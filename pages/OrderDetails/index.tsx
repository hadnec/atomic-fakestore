import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppSelector, useAppDispatch, useSeo } from '../../hooks/useCustomHooks';
import { cancelOrder, updateOrderAddress } from '../../store/userSlice';
import { showToast } from '../../store/uiSlice';
import { Text } from '../../components/atoms/Text';
import { Button } from '../../components/atoms/Button';
import { AtomImage } from '../../components/atoms/Image';
import { ArrowLeft, Package, Truck, CheckCircle, XCircle, AlertCircle, Clock, Edit2, Save, X } from 'lucide-react';
import { OrderStatus } from '../../types';

export const OrderDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { profile } = useAppSelector(state => state.user);
  
  const order = profile?.orders.find(o => o.id === id);
  const currentStatus = order?.status || 'Processing';
  
  // Edit State
  const [isEditing, setIsEditing] = useState(false);
  const [editAddress, setEditAddress] = useState('');

  useSeo({ title: order ? `Order ${order.id}` : 'Order Not Found' });

  if (!profile || !order) {
      return (
          <div className="min-h-screen pt-40 pb-20 px-4 text-center">
              <Text variant="h2">Order not found</Text>
              <Button onClick={() => navigate('/profile')} className="mt-4">Back to Profile</Button>
          </div>
      );
  }

  const handleEditClick = () => {
    setEditAddress(order.shippingAddress);
    setIsEditing(true);
  };

  const handleSaveAddress = () => {
    if (editAddress.trim().length < 5) {
      dispatch(showToast({ message: "Address is too short", type: 'error' }));
      return;
    }
    dispatch(updateOrderAddress({ orderId: order.id, address: editAddress }));
    dispatch(showToast({ message: "Shipping address updated", type: 'success' }));
    setIsEditing(false);
  };

  const handleCancel = () => {
      if (window.confirm("Are you sure you want to cancel this order? The XP earned from this purchase will be deducted from your profile, which may result in a level downgrade.")) {
          dispatch(cancelOrder(order.id));
          dispatch(showToast({ message: "Order cancelled successfully.", type: 'info' }));
      }
  };

  const statusSteps: OrderStatus[] = ['Processing', 'Shipped', 'Delivered'];
  const currentStepIndex = statusSteps.indexOf(currentStatus as OrderStatus);
  const isCancelled = currentStatus === 'Cancelled';

  // Calculate progress for the bar
  // If cancelled, we want the bar to be full width but red
  const progressPercentage = isCancelled ? 100 : (currentStepIndex / (statusSteps.length - 1)) * 100;

  return (
    <div className="min-h-screen pt-32 pb-20 px-4 animate-fade-in bg-gray-50 dark:bg-[#0d0d0d]">
       <div className="container mx-auto max-w-4xl">
          <Button variant="ghost" onClick={() => navigate('/profile')} className="mb-6 pl-0 hover:bg-transparent dark:hover:bg-transparent">
              <ArrowLeft size={20} /> Back to Orders
          </Button>

          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
              <div>
                  <div className="flex items-center gap-3 mb-2">
                    <Text variant="h1" className="text-3xl">Order #{order.id}</Text>
                    <span className={`px-3 py-1 rounded-full text-sm font-bold ${
                        isCancelled ? 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400' :
                        currentStatus === 'Delivered' ? 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400' :
                        'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400'
                    }`}>
                        {currentStatus}
                    </span>
                  </div>
                  <Text variant="caption" className="text-gray-500">Placed on {new Date(order.date).toLocaleDateString()} at {new Date(order.date).toLocaleTimeString()}</Text>
              </div>
              
              {!isCancelled && currentStatus === 'Processing' && (
                  <Button onClick={handleCancel} className="bg-white text-red-500 border border-red-200 hover:bg-red-50 hover:border-red-300 dark:bg-transparent dark:border-red-900 dark:hover:bg-red-900/20">
                      Cancel Order
                  </Button>
              )}
          </div>

          {/* Status Timeline */}
          <div className="bg-white dark:bg-white/5 p-8 rounded-3xl border border-gray-200 dark:border-white/10 mb-8 shadow-sm">
              <div className="relative">
                  {/* Line Container */}
                  <div className="absolute top-5 left-0 w-full px-5 box-border flex items-center h-1 z-0">
                      <div className="w-full h-full bg-gray-100 dark:bg-white/10 rounded-full relative overflow-hidden">
                         <div 
                            className={`absolute left-0 top-0 h-full transition-all duration-1000 ease-out ${isCancelled ? 'bg-red-500' : 'bg-green-500'}`}
                            style={{ width: `${progressPercentage}%` }}
                         />
                      </div>
                  </div>

                  <div className="relative z-10 flex justify-between">
                    {isCancelled ? (
                       // Cancelled Timeline View
                       <>
                           <div className="flex flex-col items-center gap-3 w-24 text-center">
                                <div className="w-10 h-10 rounded-full flex items-center justify-center border-4 border-gray-300 bg-white dark:bg-neutral-900 z-10 text-gray-400">
                                    <Clock size={16} />
                                </div>
                                <span className="text-xs font-bold text-gray-400">Placed</span>
                           </div>
                           <div className="flex flex-col items-center gap-3 w-24 text-center">
                                <div className="w-10 h-10 rounded-full flex items-center justify-center border-4 border-red-500 bg-red-50 dark:bg-neutral-900 z-10 text-red-500 scale-110">
                                    <XCircle size={16} />
                                </div>
                                <span className="text-xs font-bold text-red-500">Cancelled</span>
                           </div>
                       </>
                    ) : (
                        // Standard Timeline View
                        statusSteps.map((step, index) => {
                            const isCompleted = index <= currentStepIndex;
                            const isCurrent = index === currentStepIndex;
                            
                            return (
                                <div key={step} className="flex flex-col items-center gap-3 w-24 text-center">
                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center border-4 transition-all duration-500 bg-white dark:bg-neutral-900 z-10 ${
                                        isCompleted ? 'border-green-500 text-green-500 scale-110' : 'border-gray-200 dark:border-gray-700 text-gray-300'
                                    }`}>
                                        {step === 'Processing' && <Clock size={16} />}
                                        {step === 'Shipped' && <Truck size={16} />}
                                        {step === 'Delivered' && <Package size={16} />}
                                    </div>
                                    <span className={`text-xs font-bold transition-colors duration-300 ${isCurrent ? 'text-slate-900 dark:text-white' : 'text-gray-400'}`}>{step}</span>
                                </div>
                            )
                        })
                    )}
                  </div>
              </div>
          </div>

          {isCancelled && (
              <div className="bg-red-50 dark:bg-red-900/10 p-6 rounded-3xl border border-red-100 dark:border-red-900/30 mb-8 flex items-center gap-4 text-red-600 dark:text-red-400 animate-fade-in">
                  <div className="p-2 bg-red-100 dark:bg-red-900/30 rounded-full shrink-0">
                    <XCircle size={24} />
                  </div>
                  <div>
                      <p className="font-bold text-lg">Order Cancelled</p>
                      <p className="text-sm opacity-80 mt-1">This order has been officially cancelled. XP earned from this order has been deducted from your profile.</p>
                  </div>
              </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Items List */}
              <div className="lg:col-span-2 space-y-6">
                  <div className="bg-white dark:bg-white/5 p-6 rounded-3xl border border-gray-200 dark:border-white/10 shadow-sm">
                      <Text variant="h3" className="mb-4">Items</Text>
                      <div className="space-y-4">
                          {order.items.map(item => (
                              <div key={item.id} className="flex gap-4 items-center">
                                  <div className="w-20 h-20 bg-gray-50 dark:bg-white/10 rounded-xl p-2 border border-gray-100 dark:border-white/5">
                                      <AtomImage src={item.image} fit="contain" />
                                  </div>
                                  <div className="flex-1">
                                      <p className="font-bold text-slate-900 dark:text-white">{item.title}</p>
                                      <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                                  </div>
                                  <p className="font-bold text-slate-900 dark:text-white">${item.price.toFixed(2)}</p>
                              </div>
                          ))}
                      </div>
                  </div>
              </div>

              {/* Order Summary & Shipping */}
              <div className="space-y-6">
                   <div className="bg-white dark:bg-white/5 p-6 rounded-3xl border border-gray-200 dark:border-white/10 shadow-sm">
                       <Text variant="h3" className="mb-4">Summary</Text>
                       <div className="space-y-3 text-sm">
                           <div className="flex justify-between text-gray-500">
                               <span>Subtotal</span>
                               <span>${(order.total + order.discountApplied).toFixed(2)}</span>
                           </div>
                           <div className="flex justify-between text-gray-500">
                               <span>Discount</span>
                               <span className="text-green-600">-${order.discountApplied.toFixed(2)}</span>
                           </div>
                           <div className="flex justify-between text-gray-500">
                               <span>Shipping</span>
                               <span>Free</span>
                           </div>
                           <div className="border-t border-gray-100 dark:border-white/10 pt-3 flex justify-between font-bold text-lg text-slate-900 dark:text-white">
                               <span>Total</span>
                               <span>${order.total.toFixed(2)}</span>
                           </div>
                       </div>
                   </div>

                   <div className={`bg-white dark:bg-white/5 p-6 rounded-3xl border shadow-sm transition-colors ${isEditing ? 'border-black dark:border-white' : 'border-gray-200 dark:border-white/10'}`}>
                       <div className="flex justify-between items-center mb-4">
                           <Text variant="h3">Shipping Details</Text>
                           {!isCancelled && currentStatus === 'Processing' && !isEditing && (
                             <button onClick={handleEditClick} className="flex items-center gap-2 px-3 py-1.5 bg-gray-100 dark:bg-white/10 rounded-full hover:bg-gray-200 dark:hover:bg-white/20 transition-colors text-xs font-bold text-slate-900 dark:text-white">
                               <Edit2 size={14} /> Edit
                             </button>
                           )}
                       </div>
                       
                       {isEditing ? (
                         <div className="animate-fade-in">
                           <Text variant="caption" className="mb-2 block text-gray-500">Delivery Address</Text>
                           <textarea 
                              className="w-full bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-xl p-3 text-sm mb-4 outline-none focus:border-black dark:focus:border-white text-slate-900 dark:text-white resize-none shadow-inner"
                              rows={4}
                              value={editAddress}
                              onChange={(e) => setEditAddress(e.target.value)}
                           />
                           <div className="flex gap-3">
                              <Button onClick={handleSaveAddress} className="py-2.5 text-sm flex-1 bg-black text-white dark:bg-white dark:text-black hover:shadow-lg">
                                <Save size={16} /> Save Changes
                              </Button>
                              <Button onClick={() => setIsEditing(false)} variant="outline" className="py-2.5 text-sm flex-1">
                                <X size={16} /> Cancel
                              </Button>
                           </div>
                         </div>
                       ) : (
                         <div className="flex items-start gap-4 text-gray-600 dark:text-gray-300">
                             <div className="mt-1 p-2 bg-gray-100 dark:bg-white/5 rounded-full text-slate-900 dark:text-white"><AlertCircle size={20} /></div>
                             <div>
                                <p className="text-sm leading-relaxed font-medium text-slate-900 dark:text-white">{order.shippingAddress}</p>
                                <p className="text-xs text-gray-400 mt-2">Method: Standard Delivery</p>
                             </div>
                         </div>
                       )}
                   </div>
              </div>
          </div>
       </div>
    </div>
  );
};
