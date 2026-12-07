import { describe, expect, it } from 'vitest';
import { evaluateOrderApproval, OrderValidationError } from './approvalEngine';

describe('evaluateOrderApproval', () => {
  it('auto-approves when BUYER order is within single order limit and budget', () => {
    const result = evaluateOrderApproval({
      orderId: 'ORD-101',
      actorId: 'USR-1',
      actorRole: 'BUYER',
      orderTotalCents: 150_000,
      policy: {
        singleOrderLimitCents: 200_000,
        remainingBudgetCents: 1_000_000,
      },
    });

    expect(result).toEqual({
      orderId: 'ORD-101',
      status: 'APPROVED',
      reason: 'AUTO_APPROVED',
    });
  });

  it('requests manager approval when BUYER exceeds single order limit within budget', () => {
    const result = evaluateOrderApproval({
      orderId: 'ORD-102',
      actorId: 'USR-1',
      actorRole: 'BUYER',
      orderTotalCents: 250_000,
      policy: {
        singleOrderLimitCents: 200_000,
        remainingBudgetCents: 1_000_000,
      },
    });

    expect(result).toEqual({
      orderId: 'ORD-102',
      status: 'PENDING_MANAGER_APPROVAL',
      reason: 'EXCEEDS_BUYER_LIMIT',
    });
  });

  it('rejects order when total exceeds remaining budget for BUYER', () => {
    const result = evaluateOrderApproval({
      orderId: 'ORD-103',
      actorId: 'USR-1',
      actorRole: 'BUYER',
      orderTotalCents: 600_000,
      policy: {
        singleOrderLimitCents: 800_000,
        remainingBudgetCents: 500_000,
      },
    });

    expect(result).toEqual({
      orderId: 'ORD-103',
      status: 'REJECTED',
      reason: 'INSUFFICIENT_BUDGET',
    });
  });

  it('requires escalation when MANAGER order exceeds manager single order limit', () => {
    const result = evaluateOrderApproval({
      orderId: 'ORD-104',
      actorId: 'MGR-1',
      actorRole: 'MANAGER',
      orderTotalCents: 600_000,
      policy: {
        singleOrderLimitCents: 500_000,
        remainingBudgetCents: 2_000_000,
      },
    });

    expect(result).toEqual({
      orderId: 'ORD-104',
      status: 'PENDING_MANAGER_APPROVAL',
      reason: 'EXCEEDS_MANAGER_LIMIT',
    });
  });

  it('allows budget override flow for MANAGER within override cap', () => {
    const result = evaluateOrderApproval({
      orderId: 'ORD-105',
      actorId: 'MGR-1',
      actorRole: 'MANAGER',
      orderTotalCents: 700_000,
      policy: {
        singleOrderLimitCents: 500_000,
        remainingBudgetCents: 500_000,
        allowBudgetOverride: true,
        managerOverrideCapCents: 800_000,
      },
    });

    expect(result).toEqual({
      orderId: 'ORD-105',
      status: 'PENDING_MANAGER_APPROVAL',
      reason: 'BUDGET_OVERRIDE_REQUIRED',
    });
  });

  it('throws OrderValidationError on invalid amounts', () => {
    expect(() =>
      evaluateOrderApproval({
        orderId: 'ORD-106',
        actorId: 'USR-1',
        actorRole: 'BUYER',
        orderTotalCents: 0,
        policy: {
          singleOrderLimitCents: 100_000,
          remainingBudgetCents: 100_000,
        },
      })
    ).toThrow(OrderValidationError);

    expect(() =>
      evaluateOrderApproval({
        orderId: 'ORD-107',
        actorId: 'USR-1',
        actorRole: 'BUYER',
        orderTotalCents: 10_000,
        policy: {
          singleOrderLimitCents: 100_000,
          remainingBudgetCents: -1,
        },
      })
    ).toThrow(OrderValidationError);
  });
});
