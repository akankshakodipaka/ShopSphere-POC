import { orderApi } from './api';

const data = res => res.data;

// ---- orders (OrderController) ----
// OrderResponse: { id, userId, status, total, createdAt, shippingName, shippingAddress, phone,
//                  items:[{productId,productName,price,quantity,subtotal}] }
export const getOrdersOfUser = userId => orderApi.get('/v1/getOrderDetail', { params: { userId } }).then(data);
export const getAllOrders = () => orderApi.get('/v1/getOrderDetail').then(data);             // admin
export const getOrder = id => orderApi.get(`/v1/getOrderById/${id}`).then(data);
export const updateOrderStatus = (id, status) => orderApi.put(`/v1/updateOrderStatusById/${id}`, { status }).then(data);
export const cancelOrder = id => orderApi.post(`/v1/cancelOrderById/${id}`).then(data);

// ---- bill and payment (PaymentController) ----
// BillResponse: { billNo, orderId, orderStatus, billDate, shippingName, shippingAddress, phone,
//                 lines:[{productId,productName,unitPrice,quantity,lineTotal}], itemCount, total, message }
export const previewBill = () => orderApi.get('/v1/getBillOfUser').then(data);
// Places the order from the customer's cart and returns the bill (201).
// body: { userId, shippingName, shippingAddress, phone }
export const payAndPlaceOrder = body => orderApi.post('/v1/CreatesBill', body).then(data);
export const getBill = orderId => orderApi.get(`/v1/getBillById/${orderId}`).then(data);
