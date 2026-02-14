const express = require('express');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Initialize Supabase client
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;

let supabase;
if (supabaseUrl && supabaseKey) {
  supabase = createClient(supabaseUrl, supabaseKey);
} else {
  // Mock supabase client for development without Supabase
  console.log('⚠️  Supabase not configured. Using mock database for development.');
  
  // Mock database for development
  const mockUsers = [];
  
  supabase = {
    auth: {
      signInWithPassword: async ({ email, password }) => {
        // Mock authentication - in real implementation, use proper password verification
        const user = mockUsers.find(u => u.email === email);
        if (user && password === 'password') { // Simplified for demo
          return { data: { user: { id: user.id, email: user.email } }, error: null };
        }
        return { data: null, error: { message: 'Invalid credentials' } };
      },
      signUp: async ({ email, password }) => {
        // Mock user creation
        const newUser = {
          id: Date.now().toString(),
          email,
          password // In real implementation, hash the password
        };
        mockUsers.push(newUser);
        return { data: { user: newUser }, error: null };
      },
      getUser: async (token) => {
        // Mock user retrieval
        const userId = token ? 'mock-user-id' : null;
        if (userId) {
          return { data: { user: { id: userId, email: 'mock@example.com' } }, error: null };
        }
        return { data: null, error: { message: 'Invalid token' } };
      }
    },
    from: (table) => {
      return {
        select: (fields) => {
          return {
            eq: (field, value) => {
              return {
                single: async () => {
                  // Mock profile retrieval
                  return { data: { id: 'mock-user-id', email: 'mock@example.com', first_name: 'Test', last_name: 'User' }, error: null };
                }
              };
            },
            insert: async (data) => {
              // Mock profile creation
              return { data: null, error: null };
            }
          };
        }
      };
    }
  };
}

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || '*', // Configure this to your frontend URL in production
  credentials: true
}));
app.use(express.json());

// JWT Secret from Supabase Auth settings
const JWT_SECRET = process.env.JWT_SECRET;

// Helper function to generate JWT token
const generateToken = (userId) => {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: '24h' });
};

// Helper function to verify JWT token
const verifyToken = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ message: 'Access denied. No token provided.' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.userId = decoded.userId;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid token.' });
  }
};

// POST /login - Authenticate user and return token
app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    // Use Supabase Auth to sign in
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }

    // Get user profile from profiles table
    const { data: profileData, error: profileError } = await supabase
      .from('profiles')
      .select('id, email, first_name, last_name')
      .eq('id', data.user.id)
      .single();

    if (profileError) {
      // If no profile exists, use the auth user data
      const token = jwt.sign({ userId: data.user.id }, JWT_SECRET, { expiresIn: '24h' });
      
      return res.json({
        token,
        user: {
          id: data.user.id,
          email: data.user.email,
          firstName: '',
          lastName: ''
        }
      });
    }

    // Generate JWT token
    const token = jwt.sign({ userId: data.user.id }, JWT_SECRET, { expiresIn: '24h' });

    // Return token and user info
    res.json({
      token,
      user: {
        id: profileData.id,
        email: profileData.email,
        firstName: profileData.first_name,
        lastName: profileData.last_name
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Internal server error.' });
  }
});

// GET /me - Get user info using token
app.get('/api/me', verifyToken, async (req, res) => {
  try {
    // Get user profile from profiles table
    const { data: profileData, error: profileError } = await supabase
      .from('profiles')
      .select('id, email, first_name, last_name')
      .eq('id', req.userId)
      .single();

    if (profileError) {
      // If no profile exists in our table, get from auth
      const { data: { user }, error: authError } = await supabase.auth.getUser(req.headers.authorization?.split(' ')[1]);
      
      if (authError) {
        return res.status(404).json({ message: 'User not found.' });
      }

      return res.json({
        id: user.id,
        email: user.email,
        firstName: '',
        lastName: ''
      });
    }

    // Return user info
    res.json({
      id: profileData.id,
      email: profileData.email,
      firstName: profileData.first_name,
      lastName: profileData.last_name
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ message: 'Internal server error.' });
  }
});


// POST /register - Register a new user with Supabase
app.post('/api/register', async (req, res) => {
  try {
    const { email, password, firstName, lastName } = req.body;

    // Validate input
    if (!email || !password || !firstName || !lastName) {
      return res.status(400).json({ message: 'All fields are required.' });
    }

    // Use Supabase Auth to sign up
    const { data, error } = await supabase.auth.signUp({
      email,
      password
    });

    if (error) {
      return res.status(400).json({ message: error.message });
    }

    // Insert profile data
    const { error: profileError } = await supabase
      .from('profiles')
      .insert([
        {
          id: data.user.id,
          email: email,
          first_name: firstName,
          last_name: lastName
        }
      ]);

    if (profileError) {
      return res.status(500).json({ message: 'Profile creation failed.' });
    }

    // Generate JWT token
    const token = jwt.sign({ userId: data.user.id }, JWT_SECRET, { expiresIn: '24h' });

    res.status(201).json({
      token,
      user: {
        id: data.user.id,
        email: data.user.email,
        firstName,
        lastName
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Internal server error.' });
  }
});

// Serve static files (frontend)
app.use(express.static('public'));

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});