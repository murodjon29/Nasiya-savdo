import { AdminRoles } from '../enum';

export interface IPayload {
  sub: number;
  login: string;
  is_active: boolean;
  role: string;
}

export interface IAdminPayload {
  sub: number;
  username: string;
  role: AdminRoles;
}

export class TokenResponse {
  accessToken: string;
  refreshToken: string;
}
