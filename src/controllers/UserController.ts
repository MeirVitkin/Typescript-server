import { Request, Response } from 'express';
import { UserService } from '../services/UserService';
import { createUserSchema, updateUserSchema, validateObjectId } from '../utils/validation';
import { IApiResponse, ICreateUserRequest, IUpdateUserRequest } from '../types';
import { logger } from '../utils/logger';

export class UserController {
  private userService: UserService;

  constructor() {
    this.userService = new UserService();
  }

  createUser = async (req: Request, res: Response): Promise<void> => {
    try {
      const { error } = createUserSchema.validate(req.body);
      if (error) {
        res.status(400).json({
          success: false,
          error: error.details[0].message
        } as IApiResponse<null>);
        return;
      }

      const userData: ICreateUserRequest = req.body;
      const user = await this.userService.createUser(userData);

      res.status(201).json({
        success: true,
        data: user,
        message: 'User created successfully'
      } as IApiResponse<typeof user>);
    } catch (error) {
      logger.error('Error in createUser controller:', {error});
      const message = error instanceof Error ? error.message : 'Internal server error';
      res.status(error instanceof Error && error.message.includes('already exists') ? 409 : 500).json({
        success: false,
        error: message
      } as IApiResponse<null>);
    }
  };

  getUserById = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;

      if (!validateObjectId(id)) {
        res.status(400).json({
          success: false,
          error: 'Invalid user ID format'
        } as IApiResponse<null>);
        return;
      }

      const user = await this.userService.getUserById(id);

      res.status(200).json({
        success: true,
        data: user
      } as IApiResponse<typeof user>);
    } catch (error) {
      logger.error('Error in getUserById controller:', {error});
      const message = error instanceof Error ? error.message : 'Internal server error';
      res.status(error instanceof Error && error.message === 'User not found' ? 404 : 500).json({
        success: false,
        error: message
      } as IApiResponse<null>);
    }
  };

  getAllUsers = async (req: Request, res: Response): Promise<void> => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;

      if (page < 1 || limit < 1 || limit > 100) {
        res.status(400).json({
          success: false,
          error: 'Invalid pagination parameters'
        } as IApiResponse<null>);
        return;
      }

      const result = await this.userService.getAllUsers(page, limit);

      res.status(200).json({
        success: true,
        data: result
      } as IApiResponse<typeof result>);
    } catch (error) {
      logger.error('Error in getAllUsers controller:', {error});
      res.status(500).json({
        success: false,
        error: 'Internal server error'
      } as IApiResponse<null>);
    }
  };

  updateUser = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;

      if (!validateObjectId(id)) {
        res.status(400).json({
          success: false,
          error: 'Invalid user ID format'
        } as IApiResponse<null>);
        return;
      }

      const { error } = updateUserSchema.validate(req.body);
      if (error) {
        res.status(400).json({
          success: false,
          error: error.details[0].message
        } as IApiResponse<null>);
        return;
      }

      const updateData: IUpdateUserRequest = req.body;
      const user = await this.userService.updateUser(id, updateData);

      res.status(200).json({
        success: true,
        data: user,
        message: 'User updated successfully'
      } as IApiResponse<typeof user>);
    } catch (error) {
      logger.error('Error in updateUser controller:', {error});
      const message = error instanceof Error ? error.message : 'Internal server error';
      const statusCode = error instanceof Error ? 
        (error.message === 'User not found' ? 404 : 
         error.message.includes('Email already in use') ? 409 : 500) : 500;
      
      res.status(statusCode).json({
        success: false,
        error: message
      } as IApiResponse<null>);
    }
  };

  deleteUser = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;

      if (!validateObjectId(id)) {
        res.status(400).json({
          success: false,
          error: 'Invalid user ID format'
        } as IApiResponse<null>);
        return;
      }

      await this.userService.deleteUser(id);

      res.status(200).json({
        success: true,
        message: 'User deleted successfully'
      } as IApiResponse<null>);
    } catch (error) {
      logger.error('Error in deleteUser controller:', {error});
      const message = error instanceof Error ? error.message : 'Internal server error';
      res.status(error instanceof Error && error.message === 'User not found' ? 404 : 500).json({
        success: false,
        error: message
      } as IApiResponse<null>);
    }
  };

  syncUsers = async (req: Request, res: Response): Promise<void> => {
    try {
      const result = await this.userService.syncUsersFromExternalApi();

      res.status(200).json({
        success: true,
        data: result,
        message: 'User synchronization completed'
      } as IApiResponse<typeof result>);
    } catch (error) {
      logger.error('Error in syncUsers controller:', {error});
      res.status(500).json({
        success: false,
        error: 'Failed to synchronize users'
      } as IApiResponse<null>);
    }
  };

  getUserFromExternal = async (req: Request, res: Response): Promise<void> => {
    try {
      const externalId = parseInt(req.params.externalId);

      if (isNaN(externalId) || externalId <= 0) {
        res.status(400).json({
          success: false,
          error: 'Invalid external ID'
        } as IApiResponse<null>);
        return;
      }

      const user = await this.userService.getUserFromExternalApi(externalId);

      res.status(200).json({
        success: true,
        data: user
      } as IApiResponse<typeof user>);
    } catch (error) {
      logger.error('Error in getUserFromExternal controller:', {error});
      res.status(500).json({
        success: false,
        error: 'Failed to fetch user from external API'
      } as IApiResponse<null>);
    }
  };
}