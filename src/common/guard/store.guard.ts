import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from "@nestjs/common";
import { AdminRoles } from "../enum";


@Injectable()
export class StoreGuard implements CanActivate {
    async canActivate(context: ExecutionContext): Promise<boolean> {
        const req = context.switchToHttp().getRequest();
        if(req.user?.role === 'Store' || req.user?.role === AdminRoles.ADMIN || req.user?.role === AdminRoles.SUPERADMIN) {
            return true
        } else {
            throw new ForbiddenException('Forbidden user')
        }
        
    }
}