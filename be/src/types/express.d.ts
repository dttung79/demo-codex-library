declare namespace Express {
  interface UserPayload {
    sub: string;
    role: string;
    type?: string;
  }

  interface Request {
    user?: UserPayload;
  }
}
