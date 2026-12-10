import { Request, Response, NextFunction } from 'express';
export declare class AppointmentController {
    static checkAvailability(req: Request, res: Response, next: NextFunction): Promise<void>;
    static getAllAppointments(req: Request, res: Response, next: NextFunction): Promise<void>;
    static getAppointmentById(req: Request, res: Response, next: NextFunction): Promise<void>;
    static createAppointment(req: Request, res: Response, next: NextFunction): Promise<void>;
    static updateAppointmentStatus(req: Request, res: Response, next: NextFunction): Promise<void>;
    static updateAppointment(req: Request, res: Response, next: NextFunction): Promise<void>;
    static deleteAppointment(req: Request, res: Response, next: NextFunction): Promise<void>;
}
