import { UserRole } from './user';
export interface GraphQLContext {
    user?: {
        id: string;
        email: string;
        role: UserRole;
        membershipTier?: string;
    };
    permissions: string[];
    isAuthenticated: boolean;
}
export interface SubgraphConfig {
    name: string;
    url: string;
    schema?: string;
}
export interface FederationConfig {
    subgraphs: SubgraphConfig[];
    introspection?: boolean;
    playground?: boolean;
}
export type Resolver<TResult, TParent = {}, TContext = GraphQLContext, TArgs = {}> = (parent: TParent, args: TArgs, context: TContext, info: any) => Promise<TResult> | TResult;
//# sourceMappingURL=graphql.d.ts.map