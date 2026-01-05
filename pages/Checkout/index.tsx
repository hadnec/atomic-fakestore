import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { useAppSelector, useAppDispatch, useSeo } from '../../hooks/useCustomHooks';
import { showToast } from '../../store/uiSlice';
import { addOrder } from '../../store/userSlice';
import { Text } from '../../components/atoms/Text';
import { Button } from '../../components/atoms/Button';
import { AtomImage } from '../../components/atoms/Image';
import { ShieldCheck, Truck, CreditCard, MapPin, Trophy } from 'lucide-react';
import { STORAGE_KEYS } from '../../constants';
import { LOYALTY_TIERS, Order } from '../../types';

// Zod Schema
const checkoutSchema = z.object({
  firstName: z.string().min(2, "First name is required"),
  lastName: z.string().min(2, "Last name is required"),
  email: z.string().email("Invalid email address"),
  address: z.string().min(5, "Address is too short"),
  city: z.string().min(2, "City is required"),
  zip: z.string().regex(/^\d{4,10}$/, "Invalid ZIP code"),
  country: z.string().min(2, "Country is required"),
});

type CheckoutFormValues = z.infer<typeof checkoutSchema>;

export const Checkout: React.FC = () => {
  useSeo({ title: 'Checkout | Atomic Store' });
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { items } = useAppSelector(state => state.cart);
  const { profile } = useAppSelector(state => state.user);
  
  // React Hook Form setup
  const { 
    register, 
    handleSubmit, 
    watch, 
    setValue,
    formState: { errors } 
  } = useForm<CheckoutFormValues>();

  // Load saved address on mount
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.SAVED_ADDRESS);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        Object.keys(parsed).forEach((key) => {
          setValue(key as keyof CheckoutFormValues, parsed[key]);
        });
      } catch (e) {
        console.error("Failed to parse saved address");
      }
    }
    // Prefill from profile if available
    if (profile && !saved) {
       setValue("email", profile.email);
       const [first, ...last] = profile.name.split(" ");
       setValue("firstName", first);
       setValue("lastName", last.join(" "));
    }
  }, [setValue, profile]);

  // Redirect if cart is empty
  useEffect(() => {
    if (items.length === 0) {
      navigate('/');
    }
  }, [items, navigate]);

  // Input Masking helper for Zip Code
  const handleZipChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 10);
    setValue('zip', value);
  };

  const subtotal = items.reduce((acc, item) => acc + item.price * item.quantity, 0);
  
  // Loyalty Logic
  let discountRate = 0;
  if (profile) {
    const tier = LOYALTY_TIERS.find(t => t.level === profile.level);
    if (tier) discountRate = tier.discount;
  }
  const discountAmount = subtotal * discountRate;
  
  // Shipping Logic
  const [shippingMethod, setShippingMethod] = React.useState<'standard' | 'express'>('standard');
  const standardCost = subtotal > 50 ? 0 : 10; 
  const expressCost = 15;
  const shippingCost = shippingMethod === 'standard' ? standardCost : expressCost;
  const total = subtotal - discountAmount + shippingCost;

  // Live values for map
  const country = watch('country');
  const city = watch('city');
  const address = watch('address');
  const zip = watch('zip');

  const onSubmit = (data: CheckoutFormValues) => {
    const result = checkoutSchema.safeParse(data);
    
    if (!result.success) {
       dispatch(showToast({ message: 'Please check form errors', type: 'error' }));
       return;
    }

    localStorage.setItem(STORAGE_KEYS.SAVED_ADDRESS, JSON.stringify(data));

    // Generate a fake order ID
    const orderId = `ORD-${Math.floor(Math.random() * 1000000)}`;
    const earnedXp = Math.floor(total * 10); // 10 XP per dollar spent

    // Create Order Object for history
    const newOrder: Order = {
      id: orderId,
      date: Date.now(),
      items: items,
      total: total,
      discountApplied: discountAmount,
      xpEarned: earnedXp,
      shippingAddress: `${data.address}, ${data.city}, ${data.country}`,
      status: 'Processing' // Explicitly set status here
    };

    dispatch(addOrder(newOrder));

    navigate('/success', { state: { orderId, earnedXp } });
  };

  const hasAddress = country || city || address;
  const mapAddress = [address, city, zip, country].filter(Boolean).join(', ');
  const mapSrc = `https://maps.google.com/maps?q=${encodeURIComponent(mapAddress || 'United States')}&t=&z=13&ie=UTF8&iwloc=&output=embed`;

  return (
    <div className="min-h-screen pt-36 pb-20 px-4 bg-[#f5f5f7] dark:bg-[#0d0d0d] animate-fade-in">
      <div className="container mx-auto max-w-6xl">
        <Text variant="h1" className="mb-8">Checkout</Text>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Form */}
          <div className="lg:col-span-7 space-y-8">
            
            {/* Shipping Address */}
            <section className="bg-white dark:bg-white/5 p-6 md:p-8 rounded-3xl shadow-sm border border-gray-200 dark:border-white/10">
              <div className="flex items-center gap-2 mb-6">
                 <ShieldCheck className="text-accent dark:text-blue-400" />
                 <Text variant="h2" className="text-xl">Shipping Address</Text>
              </div>
              
              <form id="checkout-form" onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                <div className="flex flex-col gap-1.5">
                  <Label>First Name</Label>
                  <Input 
                    {...register("firstName", { required: "Required", minLength: { value: 2, message: "Too short" } })} 
                    hasError={!!errors.firstName}
                  />
                  <ErrorMsg>{errors.firstName?.message}</ErrorMsg>
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label>Last Name</Label>
                  <Input 
                    {...register("lastName", { required: "Required" })} 
                    hasError={!!errors.lastName}
                  />
                   <ErrorMsg>{errors.lastName?.message}</ErrorMsg>
                </div>

                <div className="flex flex-col gap-1.5 md:col-span-2">
                  <Label>Email</Label>
                  <Input 
                    type="email"
                    {...register("email", { required: "Required", pattern: { value: /^\S+@\S+$/i, message: "Invalid email" } })} 
                    hasError={!!errors.email}
                  />
                   <ErrorMsg>{errors.email?.message}</ErrorMsg>
                </div>

                <div className="md:col-span-2 border-t border-gray-100 dark:border-white/5 my-2"></div>
                
                <div className="flex flex-col gap-1.5">
                  <Label>Country</Label>
                  <Input 
                    {...register("country", { required: "Required" })} 
                    hasError={!!errors.country}
                  />
                   <ErrorMsg>{errors.country?.message}</ErrorMsg>
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label>City</Label>
                  <Input 
                    {...register("city", { required: "Required" })} 
                    hasError={!!errors.city}
                  />
                   <ErrorMsg>{errors.city?.message}</ErrorMsg>
                </div>

                <div className="flex flex-col gap-1.5 md:col-span-2">
                  <Label>Address</Label>
                  <Input 
                    {...register("address", { required: "Required", minLength: 5 })} 
                    hasError={!!errors.address}
                  />
                   <ErrorMsg>{errors.address?.message}</ErrorMsg>
                </div>

                <div className="flex flex-col gap-1.5 md:col-span-2">
                  <Label>ZIP Code</Label>
                  <Input 
                    {...register("zip", { 
                        required: "Required", 
                        pattern: { value: /^\d{4,10}$/, message: "Invalid Zip" },
                        onChange: handleZipChange
                    })} 
                    hasError={!!errors.zip}
                    placeholder="Numbers only"
                  />
                   <ErrorMsg>{errors.zip?.message}</ErrorMsg>
                </div>
              </form>
            </section>
            
            {/* Map Widget */}
            <section className="bg-white dark:bg-white/5 p-2 rounded-3xl shadow-sm border border-gray-200 dark:border-white/10 overflow-hidden">
               <div className="relative w-full h-64 md:h-80 rounded-2xl overflow-hidden bg-gray-100 dark:bg-black/20">
                 {hasAddress ? (
                   <iframe 
                     width="100%" 
                     height="100%" 
                     src={mapSrc}
                     frameBorder="0" 
                     scrolling="no" 
                     marginHeight={0} 
                     marginWidth={0}
                     className="grayscale dark:invert dark:grayscale-[0.8] transition-all duration-1000"
                     title="Location Map"
                   />
                 ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-gray-400 dark:text-gray-600 p-8 text-center">
                        <MapPin size={48} className="mb-4 opacity-50" />
                        <p className="text-sm">Enter your Country, City, and Address to see your location on the map.</p>
                    </div>
                 )}
               </div>
            </section>

            {/* Delivery Options */}
            <section className="bg-white dark:bg-white/5 p-6 md:p-8 rounded-3xl shadow-sm border border-gray-200 dark:border-white/10">
              <div className="flex items-center gap-2 mb-6">
                 <Truck className="text-accent dark:text-blue-400" />
                 <Text variant="h2" className="text-xl">Delivery Method</Text>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Standard Option */}
                <div 
                   onClick={() => setShippingMethod('standard')}
                   className={`cursor-pointer p-4 rounded-2xl border-2 transition-all relative ${shippingMethod === 'standard' ? 'border-black dark:border-white bg-gray-50 dark:bg-white/10' : 'border-gray-200 dark:border-white/5 hover:border-gray-300'}`}
                >
                   <div className="flex justify-between items-center mb-2">
                      <span className="font-semibold text-slate-900 dark:text-white">Standard</span>
                      <span className="font-bold text-green-600 dark:text-green-400">
                         {standardCost === 0 ? 'Free' : `$${standardCost.toFixed(2)}`}
                      </span>
                   </div>
                   <p className="text-sm text-gray-500">5-7 Business Days</p>
                   {subtotal > 50 && <span className="text-xs text-accent mt-1 block">Qualified for Free Shipping</span>}
                </div>

                {/* Express Option */}
                <div 
                   onClick={() => setShippingMethod('express')}
                   className={`cursor-pointer p-4 rounded-2xl border-2 transition-all relative ${shippingMethod === 'express' ? 'border-black dark:border-white bg-gray-50 dark:bg-white/10' : 'border-gray-200 dark:border-white/5 hover:border-gray-300'}`}
                >
                   <div className="flex justify-between items-center mb-2">
                      <span className="font-semibold text-slate-900 dark:text-white">Express</span>
                      <span className="font-bold text-slate-900 dark:text-white">${expressCost.toFixed(2)}</span>
                   </div>
                   <p className="text-sm text-gray-500">2-3 Business Days</p>
                </div>
              </div>
            </section>
          </div>

          {/* Right Column: Summary */}
          <div className="lg:col-span-5">
             <div className="sticky top-28 bg-white dark:bg-white/5 p-6 md:p-8 rounded-3xl shadow-xl border border-white/50 dark:border-white/10 backdrop-blur-md">
                <Text variant="h2" className="text-xl mb-6">Order Summary</Text>
                
                <div className="space-y-4 mb-6 max-h-80 overflow-y-auto custom-scrollbar pr-2">
                   {items.map(item => (
                      <div key={item.id} className="flex gap-4 items-center">
                         <div className="w-16 h-16 bg-white p-2 rounded-lg border border-gray-100 flex-shrink-0">
                            <AtomImage src={item.image} fit="contain" />
                         </div>
                         <div className="flex-1 min-w-0">
                            <p className="font-medium text-sm text-slate-900 dark:text-white truncate">{item.title}</p>
                            <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                         </div>
                         <p className="font-semibold text-sm text-slate-900 dark:text-white">
                            ${(item.price * item.quantity).toFixed(2)}
                         </p>
                      </div>
                   ))}
                </div>

                <div className="space-y-3 border-t border-gray-100 dark:border-white/10 pt-6 text-sm">
                   <div className="flex justify-between text-gray-600 dark:text-gray-400">
                      <span>Subtotal</span>
                      <span>${subtotal.toFixed(2)}</span>
                   </div>
                   
                   {discountAmount > 0 && (
                     <div className="flex justify-between text-accent dark:text-blue-400 font-medium animate-pulse">
                        <span className="flex items-center gap-1"><Trophy size={14} /> Level {profile?.level} Discount</span>
                        <span>-${discountAmount.toFixed(2)}</span>
                     </div>
                   )}

                   <div className="flex justify-between text-gray-600 dark:text-gray-400">
                      <span>Shipping</span>
                      <span>{shippingCost === 0 ? 'Free' : `$${shippingCost.toFixed(2)}`}</span>
                   </div>
                </div>

                <div className="flex justify-between items-center mt-6 pt-6 border-t border-gray-100 dark:border-white/10">
                   <span className="font-bold text-lg text-slate-900 dark:text-white">Total</span>
                   <span className="font-bold text-2xl text-slate-900 dark:text-white">${total.toFixed(2)}</span>
                </div>

                <Button 
                   onClick={handleSubmit(onSubmit)} 
                   className="w-full mt-8 py-4 text-lg flex items-center justify-center gap-2 dark:bg-white dark:text-black dark:hover:bg-gray-200"
                >
                   <CreditCard size={20} />
                   Place Order
                </Button>
                
                <div className="mt-4 flex justify-center gap-2 text-gray-400">
                  <ShieldCheck size={16} />
                  <span className="text-xs">Secure encrypted checkout</span>
                </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const Label: React.FC<{children: React.ReactNode}> = ({ children }) => (
  <label className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 ml-1">
      {children}
  </label>
);

const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement> & { hasError?: boolean }>(
  ({ hasError, className = '', ...props }, ref) => (
    <input 
      ref={ref}
      className={`
        w-full bg-gray-50 dark:bg-black/20 border p-3 rounded-xl outline-none transition-all
        text-slate-900 dark:text-white placeholder-gray-400
        ${hasError 
          ? 'border-red-500 focus:border-red-500 bg-red-50/10' 
          : 'border-gray-200 dark:border-white/10 focus:border-black dark:focus:border-white'}
        ${className}
      `}
      {...props}
    />
  )
);

const ErrorMsg: React.FC<{children: React.ReactNode}> = ({ children }) => {
  if (!children) return null;
  return <span className="text-xs text-red-500 font-medium ml-1 animate-fade-in">{children}</span>;
};
