import { Types } from 'mongoose';

export interface IUser {
  name: string;
  email: string;
  phone?: string;
  website?: string;
  company?: {
    name: string;
    catchPhrase?: string;
    bs?: string;
  };
  address?: {
    street: string;
    suite: string;
    city: string;
    zipcode: string;
    geo: {
      lat: string;
      lng: string;
    };
  };
  externalId?: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IUserResponse extends IUser {
  _id: string;
}

export interface ICreateUserRequest {
  name: string;
  email: string;
  phone?: string;
  website?: string;
}

export interface IUpdateUserRequest {
  name?: string;
  email?: string;
  phone?: string;
  website?: string;
}

export interface IApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface IExternalUser {
  id: number;
  name: string;
  username: string;
  email: string;
  address: {
    street: string;
    suite: string;
    city: string;
    zipcode: string;
    geo: {
      lat: string;
      lng: string;
    };
  };
  phone: string;
  website: string;
  company: {
    name: string;
    catchPhrase: string;
    bs: string;
  };
}