import axios, { AxiosInstance } from 'axios';
import { config } from '../config/config';
import { IExternalUser } from '../types';
import { logger } from '../utils/logger';

export class ExternalApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: config.externalApiBaseUrl,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json'
      }
    });

    // Request interceptor
    this.api.interceptors.request.use(
      (config) => {
        logger.info(`External API Request: ${config.method?.toUpperCase()} ${config.url}`);
        return config;
      },
      (error) => {
        logger.error('External API Request Error:', {error});
        return Promise.reject(error);
      }
    );

    // Response interceptor
    this.api.interceptors.response.use(
      (response) => {
        logger.info(`External API Response: ${response.status} ${response.config.url}`);
        return response;
      },
      (error) => {
        logger.error('External API Response Error:', error.response?.data || error.message);
        return Promise.reject(error);
      }
    );
  }

  async getUsers(): Promise<IExternalUser[]> {
    try {
      const response = await this.api.get<IExternalUser[]>('/users');
      return response.data;
    } catch (error) {
      logger.error('Error fetching users from external API:', {error});
      throw new Error('Failed to fetch users from external API');
    }
  }

  async getUserById(id: number): Promise<IExternalUser> {
    try {
      const response = await this.api.get<IExternalUser>(`/users/${id}`);
      return response.data;
    } catch (error) {
      logger.error(`Error fetching user ${id} from external API:`, {error});
      throw new Error(`Failed to fetch user ${id} from external API`);
    }
  }

  async createUser(userData: Partial<IExternalUser>): Promise<IExternalUser> {
    try {
      const response = await this.api.post<IExternalUser>('/users', userData);
      return response.data;
    } catch (error) {
      logger.error('Error creating user in external API:', {error});
      throw new Error('Failed to create user in external API');
    }
  }
}
