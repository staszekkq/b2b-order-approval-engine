export type UserRole = 'BUYER' | 'MANAGER';

export type ApprovalStatus =
  | 'APPROVED'
  | 'PENDING_MANAGER_APPROVAL'
  | 'REJECTED';

export type DecisionReason =
  | 'AUTO_APPROVED'
  | 'EXCEEDS_BUYER_LIMIT'
  | 'EXCEEDS_MANAGER_LIMIT'
  | 'INSUFFICIENT_BUDGET'
  | 'BUDGET_OVERRIDE_REQUIRED';

export interface ApprovalPolicy {
  singleOrderLimitCents: number;
  remainingBudgetCents: number;
  allowBudgetOverride?: boolean;
  managerOverrideCapCents?: number;
}

export interface ApprovalRequest {
  orderId: string;
  actorId: string;
  actorRole: UserRole;
  orderTotalCents: number;
  policy: ApprovalPolicy;
}

export interface ApprovalDecision {
  orderId: string;
  status: ApprovalStatus;
  reason: DecisionReason;
  requiresManagerId?: string;
}
