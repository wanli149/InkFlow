import { UserRole } from '../../user/enums/user-role.enum';

export interface TokenPayload {
  sub: string; // user id
  email: string;
  username: string;
  role: UserRole;
  iat?: number;
  exp?: number;
}
