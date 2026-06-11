export interface User {
  id: string;
  email: string;
  status: string;
  emailVerified: boolean;
  mfaEnabled: boolean;
  primary_role?: string;
  profile?: UserProfile;
  userRoles?: UserRole[];
  createdAt: string;
  updatedAt: string;
}

export interface UserProfile {
  id: string;
  firstName: string;
  lastName: string;
  avatarUrl?: string;
  phone?: string;
  gender?: string;
  timezone: string;
  locale: string;
}

export interface UserRole {
  id: string;
  tenantId: string;
  roleId: string;
  isPrimary: boolean;
  role?: Role;
  tenant?: Institution;
}

export interface Role {
  id: string;
  name: string;
  description?: string;
  isSystem: boolean;
  systemKey?: string;
  system_key?: string;
  permissions: string[];
}

export interface Institution {
  id: string;
  slug: string;
  name: string;
  status: string;
  subscriptionTier: string;
  settings: Record<string, unknown>;
  branding: Record<string, unknown>;
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface LoginCredentials {
  email: string;
  password: string;
  tenantId?: string;
  mfaCode?: string;
  rememberMe?: boolean;
}

export interface RegisterData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
  invitationToken?: string;
}

export interface AuthState {
  user: User | null;
  token: TokenPair | null;
  tenant: Institution | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}
