// Order statuses as the Order service defines them.
export const STATUSES = ['PLACED', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED'];

// Only a hint for the admin screen about the usual next step. The Order service decides what is allowed
// and answers with an error message if a change is not possible.
export const NEXT_STATUS = {
  PLACED: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['SHIPPED', 'CANCELLED'],
  SHIPPED: ['DELIVERED'],
  DELIVERED: [],
  CANCELLED: []
};

export const CUSTOMER_CAN_CANCEL = ['PLACED', 'CONFIRMED'];
