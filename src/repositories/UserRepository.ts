import { User, IUserDocument } from '../models/User';
import { ICreateUserRequest, IUpdateUserRequest } from '../types';
import { logger } from '../utils/logger';

export class UserRepository {
  async create(userData: ICreateUserRequest): Promise<IUserDocument> {
    try {
      const user = new User(userData);
      return await user.save();
    } catch (error) {
      logger.error('Error creating user in database:', {error});
      throw error;
    }
  }

  async findById(id: string): Promise<IUserDocument | null> {
    try {
      return await User.findById(id);
    } catch (error) {
      logger.error('Error finding user by id:', {error});
      throw error;
    }
  }

  async findByEmail(email: string): Promise<IUserDocument | null> {
    try {
      return await User.findOne({ email });
    } catch (error) {
      logger.error('Error finding user by email:', {error});
      throw error;
    }
  }

  async findAll(page: number = 1, limit: number = 10): Promise<{users: IUserDocument[], total: number}> {
    try {
      const skip = (page - 1) * limit;
      const [users, total] = await Promise.all([
        User.find().skip(skip).limit(limit).sort({ createdAt: -1 }),
        User.countDocuments()
      ]);
      return { users, total };
    } catch (error) {
      logger.error('Error finding all users:', {error});
      throw error;
    }
  }

  async update(id: string, updateData: IUpdateUserRequest): Promise<IUserDocument | null> {
    try {
      return await User.findByIdAndUpdate(
        id,
        { ...updateData, updatedAt: new Date() },
        { new: true, runValidators: true }
      );
    } catch (error) {
      logger.error('Error updating user:', {error});
      throw error;
    }
  }

  async delete(id: string): Promise<IUserDocument | null> {
    try {
      return await User.findByIdAndDelete(id);
    } catch (error) {
      logger.error('Error deleting user:', {error});
      throw error;
    }
  }

  async findByExternalId(externalId: number): Promise<IUserDocument | null> {
    try {
      return await User.findOne({ externalId });
    } catch (error) {
      logger.error('Error finding user by external id:', {error});
      throw error;
    }
  }

  async createFromExternal(externalUser: any): Promise<IUserDocument> {
    try {
      const userData = {
        name: externalUser.name,
        email: externalUser.email,
        phone: externalUser.phone,
        website: externalUser.website,
        company: externalUser.company,
        address: externalUser.address,
        externalId: externalUser.id
      };
      
      const user = new User(userData);
      return await user.save();
    } catch (error) {
      logger.error('Error creating user from external data:', {error});
      throw error;
    }
  }
}