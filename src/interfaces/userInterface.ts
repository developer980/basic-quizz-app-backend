// user data/session interface

export interface UserInterface {
  userName?: string;
  fullName?: string;
  email: string;
  password?: string;
  profilePicture?: string | null;
  subscriptionStatus?: number | null;
  userType?: string;
  provider?: string;
  country?: string;
}

export interface UserLoginInterface extends UserInterface {
  remember: boolean;
}

export interface UserProfileInterface {
  id: number;
  userName?: string;
  fullName?: string;
  email?: string;
  password?: string;
  profilePicture?: string | Blob;
  country?: string;
}

export interface UserDataInterface {
  id: number;
  username: string;
  fullName?: string;
  email: string;
  subscriptionType: string;
  profilePicture?: string;
  userType?: string;
  subscriptionId?: string;
  subscriptionStatus?: string;
}

export interface UserSessionDataInterface {
  userId?: string;
  email?: string;
  otpCode?: string;
  userType?: string;
}

export interface SubscriptionInterface {
  userId: number;
  subscriptionType: string;
  subscriptionId?: string;
}

export interface SubscriptionItemInterface {
  subscription?: string;
  status?: string;
  productName?: string;
}

export interface SessionInterface {
  userId: number;
  sessionToken: string;
  expires: Date;
}

export interface UserProfileDataInterface {
  id?: number;
  username?: string;
  fullName?: string;
  name: string;
  email: string;
  userType: string;
  country?: string;
  status?: string;
}
