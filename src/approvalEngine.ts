import { ApprovalDecision, ApprovalRequest } from './types';

export class OrderValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'OrderValidationError';
  }
}

function assertNonNegativeInteger(value: number, fieldName: string): void {
  if (!Number.isInteger(value) || value < 0) {
    throw new OrderValidationError(
      `${fieldName} must be a non-negative integer, received: ${value}`
    );
  }
}

function assertPositiveInteger(value: number, fieldName: string): void {
  if (!Number.isInteger(value) || value <= 0) {
    throw new OrderValidationError(
      `${fieldName} must be a positive integer, received: ${value}`
    );
  }
}

export function evaluateOrderApproval(request: ApprovalRequest): ApprovalDecision {
  const { orderId, actorRole, orderTotalCents, policy } = request;
  const {
    singleOrderLimitCents,
    remainingBudgetCents,
    allowBudgetOverride = false,
    managerOverrideCapCents = remainingBudgetCents,
  } = policy;

  assertPositiveInteger(orderTotalCents, 'orderTotalCents');
  assertNonNegativeInteger(singleOrderLimitCents, 'singleOrderLimitCents');
  assertNonNegativeInteger(remainingBudgetCents, 'remainingBudgetCents');
  assertNonNegativeInteger(managerOverrideCapCents, 'managerOverrideCapCents');

  if (orderTotalCents > remainingBudgetCents) {
    if (
      allowBudgetOverride &&
      actorRole === 'MANAGER' &&
      orderTotalCents <= managerOverrideCapCents
    ) {
      return {
        orderId,
        status: 'PENDING_MANAGER_APPROVAL',
        reason: 'BUDGET_OVERRIDE_REQUIRED',
      };
    }

    return {
      orderId,
      status: 'REJECTED',
      reason: 'INSUFFICIENT_BUDGET',
    };
  }

  if (orderTotalCents <= singleOrderLimitCents) {
    return {
      orderId,
      status: 'APPROVED',
      reason: 'AUTO_APPROVED',
    };
  }

  return {
    orderId,
    status: 'PENDING_MANAGER_APPROVAL',
    reason:
      actorRole === 'MANAGER' ? 'EXCEEDS_MANAGER_LIMIT' : 'EXCEEDS_BUYER_LIMIT',
  };
}
