import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface User {
  id: string;
  username: string;
  email: string;
  role: 'user' | 'admin';
  createdAt: string;
  avatar?: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (username: string, email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  updateUser: (userData: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Demo users for development
const DEMO_USERS: (User & { password: string })[] = [
  {
    id: '1',
    username: 'demo_user',
    email: 'demo@voicesathi.com',
    password: 'demo123',
    role: 'user',
    createdAt: new Date().toISOString(),
    avatar: '/images/default-avatar.png'
  },
  {
    id: '2',
    username: 'admin',
    email: 'admin@voicesathi.com',
    password: 'admin123',
    role: 'admin',
    createdAt: new Date().toISOString(),
    avatar: '/images/admin-avatar.png'
  }
];

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for existing session on mount
    const storedUser = localStorage.getItem('voicesathi_user');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (error) {
        localStorage.removeItem('voicesathi_user');
      }
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    setIsLoading(true);
    try {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 800));

      // Check demo users or stored users
      const storedUsers = JSON.parse(localStorage.getItem('voicesathi_users') || '[]');
      const allUsers = [...DEMO_USERS, ...storedUsers];
      
      const foundUser = allUsers.find(u => 
        (u.email === email || u.username === email) && u.password === password
      );

      if (foundUser) {
        const { password: _, ...userWithoutPassword } = foundUser;
        setUser(userWithoutPassword as User);
        localStorage.setItem('voicesathi_user', JSON.stringify(userWithoutPassword));
        return { success: true };
      }

      return { success: false, error: 'Invalid email or password' };
    } catch (error) {
      return { success: false, error: 'Login failed. Please try again.' };
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (username: string, email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    setIsLoading(true);
    try {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 800));

      // Check if user already exists
      const storedUsers = JSON.parse(localStorage.getItem('voicesathi_users') || '[]');
      const allUsers = [...DEMO_USERS, ...storedUsers];
      
      if (allUsers.some(u => u.email === email)) {
        return { success: false, error: 'Email already registered' };
      }

      if (allUsers.some(u => u.username === username)) {
        return { success: false, error: 'Username already taken' };
      }

      // Create new user
      const newUser = {
        id: Date.now().toString(),
        username,
        email,
        password,
        role: 'user' as const,
        createdAt: new Date().toISOString(),
        avatar: '/images/default-avatar.png'
      };

      storedUsers.push(newUser);
      localStorage.setItem('voicesathi_users', JSON.stringify(storedUsers));

      const { password: _, ...userWithoutPassword } = newUser;
      setUser(userWithoutPassword);
      localStorage.setItem('voicesathi_user', JSON.stringify(userWithoutPassword));

      return { success: true };
    } catch (error) {
      return { success: false, error: 'Registration failed. Please try again.' };
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    setUser(null);
    localStorage.removeItem('voicesathi_user');
  };

  const updateUser = (userData: Partial<User>) => {
    if (user) {
      const updatedUser = { ...user, ...userData };
      setUser(updatedUser);
      localStorage.setItem('voicesathi_user', JSON.stringify(updatedUser));
    }
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      isAuthenticated: !!user, 
      isLoading, 
      login, 
      register, 
      logout,
      updateUser 
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
