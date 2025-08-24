import { UserRepository } from '../repositories/UserRepository';
import { ExternalApiService } from './ExternalApiService';
import { IUser, ICreateUserRequest, IUpdateUserRequest, IUserResponse } from '../types';
import { logger } from '../utils/logger';

export class UserService {
  private userRepository: UserRepository;
  private externalApiService: ExternalApiService;

  constructor() {
    this.userRepository = new UserRepository();
    this.externalApiService = new ExternalApiService();
  }

  async createUser(userData: ICreateUserRequest): Promise<IUserResponse> {
    try {
      // Check if user already exists
      const existingUser = await this.userRepository.findByEmail(userData.email);
      if (existingUser) {
        throw new Error('User with this email already exists');
      }

      const user = await this.userRepository.create(userData);
      logger.info(`User created successfully: ${user._id}`);
      return this.transformToResponse(user);
    } catch (error) {
      logger.error('Error in createUser service:', {error});
      throw error;
    }
  }

  async getUserById(id: string): Promise<IUserResponse> {
    try {
      const user = await this.userRepository.findById(id);
      if (!user) {
        throw new Error('User not found');
      }
      return this.transformToResponse(user);
    } catch (error) {
      logger.error('Error in getUserById service:', {error});
      throw error;
    }
  }

  async getAllUsers(page: number = 1, limit: number = 10): Promise<{users: IUserResponse[], total: number, page: number, totalPages: number}> {
    try {
      const { users, total } = await this.userRepository.findAll(page, limit);
      const totalPages = Math.ceil(total / limit);
      
      return {
        users: users.map(user => this.transformToResponse(user)),
        total,
        page,
        totalPages
      };
    } catch (error) {
      logger.error('Error in getAllUsers service:', {error});
      throw error;
    }
  }

  async updateUser(id: string, updateData: IUpdateUserRequest): Promise<IUserResponse> {
    try {
      // If email is being updated, check for duplicates
      if (updateData.email) {
        const existingUser = await this.userRepository.findByEmail(updateData.email);
        if (existingUser && existingUser._id.toString() !== id) {
          throw new Error('Email already in use by another user');
        }
      }

      const user = await this.userRepository.update(id, updateData);
      if (!user) {
        throw new Error('User not found');
      }

      logger.info(`User updated successfully: ${user._id}`);
      return this.transformToResponse(user);
    } catch (error) {
      logger.error('Error in updateUser service:', {error});
      throw error;
    }
  }

  async deleteUser(id: string): Promise<void> {
    try {
      const user = await this.userRepository.delete(id);
      if (!user) {
        throw new Error('User not found');
      }
      logger.info(`User deleted successfully: ${id}`);
    } catch (error) {
      logger.error('Error in deleteUser service:', {error});
      throw error;
    }
  }

  async syncUsersFromExternalApi(): Promise<{imported: number, skipped: number}> {
    try {
      const externalUsers = await this.externalApiService.getUsers();
      let imported = 0;
      let skipped = 0;

      for (const externalUser of externalUsers) {
        try {
          // Check if user already exists by external ID
          const existingUser = await this.userRepository.findByExternalId(externalUser.id);
          
          if (!existingUser) {
            await this.userRepository.createFromExternal(externalUser);
            imported++;
          } else {
            skipped++;
          }
        } catch (error) {
          logger.warn(`Failed to import user ${externalUser.id}:`, {error});
          skipped++;
        }
      }

      logger.info(`User sync completed: ${imported} imported, ${skipped} skipped`);
      return { imported, skipped };
    } catch (error) {
      logger.error('Error in syncUsersFromExternalApi service:', {error});
      throw error;
    }
  }

  async getUserFromExternalApi(externalId: number): Promise<IUserResponse> {
    try {
      // First check if we have this user locally
      let user = await this.userRepository.findByExternalId(externalId);
      
      if (!user) {
        // Fetch from external API and save locally
        const externalUser = await this.externalApiService.getUserById(externalId);
        user = await this.userRepository.createFromExternal(externalUser);
        logger.info(`User imported from external API: ${user._id}`);
      }

      return this.transformToResponse(user);
    } catch (error) {
      logger.error('Error in getUserFromExternalApi service:', {error});
      throw error;
    }
  }

  private transformToResponse(user: any): IUserResponse {
    return {
      _id: user._id.toString(),
      name: user.name,
      email: user.email,
      phone: user.phone,
      website: user.website,
      company: user.company,
      address: user.address,
      externalId: user.externalId,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    };
  }
}