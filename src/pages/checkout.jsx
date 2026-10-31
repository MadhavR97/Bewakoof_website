import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { ToastContainer, toast, Slide } from 'react-toastify'
import Navbar from '../component/navbar'
import quality from '/SingleProduct/quality-product.png'
import security from '/SingleProduct/cyber-security.png'
import returnpolicy from '/SingleProduct/return.png'
import cartSave from '/Cart/discount.png'
import { useCart } from '../context/CartContext'

const API = 'https://bewakoof-db-deploy.onrender.com'

const emptyAddress = {
    fullName: '',
    mobile: '',
    pincode: '',
    line1: '',
    line2: '',
    city: '',
    state: '',
    landmark: '',
    type: 'Home'
}

function Field({ label, name, value, onChange, placeholder, error, maxLength, inputMode }) {
    return (
        <div>
            <label htmlFor={name} className='text-xs font-semibold text-gray-500'>{label}</label>
            <input
                id={name}
                name={name}
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                maxLength={maxLength}
                inputMode={inputMode}
                className={`w-full border rounded px-3 py-2 mt-1 text-sm outline-none focus:border-[#FEBF00] ${error ? 'border-red-500' : 'border-[gray]'}`}
            />
            {error && <p className='text-[10px] text-red-600 font-semibold mt-1'>{error}</p>}
        </div>
    )
}

function Checkout() {
    const navigate = useNavigate()
    const pageRef = useRef(null)

    const [cart, setCart] = useState([])
    const [loading, setLoading] = useState(true)
    const [address, setAddress] = useState(emptyAddress)
    const [errors, setErrors] = useState({})
    const [hasSavedAddress, setHasSavedAddress] = useState(false)
    const [placedOrder, setPlacedOrder] = useState(null)
    const { fetchCart } = useCart()

    const user = JSON.parse(localStorage.getItem('user') || 'null')
    const storageKey = `bewakoofAddress_${user?.username || 'guest'}`

    useEffect(() => {
        let active = true

        axios.get(`${API}/cart`)
            .then((res) => {
                if (active) setCart(res.data)
            })
            .catch((err) => {
                console.log('Error fetching cart items:', err)
                toast.error('Unable to load your bag. Please try again.', {
                    position: 'top-right',
                    autoClose: 2000,
                    theme: 'dark'
                })
            })
            .finally(() => {
                if (active) setLoading(false)
            })

        return () => {
            active = false
        }
    }, [])

    useEffect(() => {
        const saved = JSON.parse(localStorage.getItem(storageKey) || 'null')
        if (saved) {
            setAddress({ ...emptyAddress, ...saved })
            setHasSavedAddress(true)
        }
    }, [storageKey])

    useEffect(() => {
        if (placedOrder) {
            window.scrollTo(0, 0)
        }
    }, [placedOrder])

    const handleChange = (e) => {
        const { name, value } = e.target
        setAddress(prev => ({ ...prev, [name]: value }))
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }))
        }
    }

    const validate = () => {
        const next = {}

        if (address.fullName.trim().length < 3) {
            next.fullName = 'Enter your full name'
        }
        if (!/^[6-9]\d{9}$/.test(address.mobile.trim())) {
            next.mobile = 'Enter a valid 10-digit mobile number'
        }
        if (!/^\d{6}$/.test(address.pincode.trim())) {
            next.pincode = 'Enter a valid 6-digit pincode'
        }
        if (!address.line1.trim()) {
            next.line1 = 'House no. / building is required'
        }
        if (!address.line2.trim()) {
            next.line2 = 'Street / area is required'
        }
        if (!address.city.trim()) {
            next.city = 'Enter your city'
        }
        if (!address.state.trim()) {
            next.state = 'Enter your state'
        }

        setErrors(next)
        return Object.keys(next).length === 0
    }

    const handleSubmit = async (e) => {
        e.preventDefault()

        if (!validate()) {
            pageRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
            toast.error('Please fill in the highlighted address fields.', {
                position: 'top-right',
                autoClose: 2000,
                theme: 'dark'
            })
            return
        }

        localStorage.setItem(storageKey, JSON.stringify(address))
        setHasSavedAddress(true)

        const order = {
            id: `BWK${Date.now().toString().slice(-8)}`,
            amount: subtotal,
            items: cart.reduce((acc, e) => acc + (e.quantity || 1), 0),
            address: { ...address }
        }

        try {
            await Promise.all(cart.map((item) => axios.delete(`${API}/cart/${item.id}`)))
            fetchCart()
        } catch (err) {
            console.log('Error clearing cart after order:', err)
        }

        setPlacedOrder(order)
    }

    const subtotal = cart.reduce((acc, e) => acc + e.price * (e.quantity || 1), 0)
    const totalMrp = cart.reduce((acc, e) => acc + (e.mrp || e.price) * (e.quantity || 1), 0)
    const totalDiscount = totalMrp - subtotal

    if (placedOrder) {
        return (
            <div className='relative w-full min-h-screen bg-gradient-to-br from-[#0f9d58] via-[#0b8a3e] to-[#06692f] flex flex-col justify-center items-center px-5 py-10 pt-40 overflow-hidden'>
                <div className='absolute top-[-80px] left-[-80px] w-[240px] h-[240px] rounded-full bg-white/10 blur-2xl'></div>
                <div className='absolute bottom-[-100px] right-[-60px] w-[280px] h-[280px] rounded-full bg-white/10 blur-2xl'></div>

                <div className='relative w-[140px] h-[140px] flex justify-center items-center'>
                    <span className='absolute inset-0 rounded-full border-2 border-white/40 animate-success-ring'></span>
                    <span className='absolute inset-0 rounded-full border-2 border-white/30 animate-success-ring [animation-delay:0.5s]'></span>
                    <div className='w-[110px] h-[110px] rounded-full bg-white flex justify-center items-center shadow-2xl animate-success-pop'>
                        <i className='fa-solid fa-check text-5xl text-[#0b8a3e]'></i>
                    </div>
                </div>

                <p className='text-white font-extrabold text-2xl md:text-3xl mt-8 text-center animate-fade-up'>Order Placed Successfully!</p>
                <p className='text-white/90 text-sm md:text-base mt-3 text-center animate-fade-up [animation-delay:0.15s]'>Thank you for shopping with Bewakoof®</p>

                <div className='bg-white/15 border border-white/25 rounded-xl px-6 py-5 mt-7 w-full max-w-[390px] text-white animate-fade-up [animation-delay:0.3s] backdrop-blur-sm'>
                    <div className='flex justify-between text-sm'>
                        <span className='text-white/80'>Order ID</span>
                        <span className='font-bold'>#{placedOrder.id}</span>
                    </div>
                    <div className='flex justify-between text-sm mt-3'>
                        <span className='text-white/80'>Amount Paid ({placedOrder.items} {placedOrder.items === 1 ? 'item' : 'items'})</span>
                        <span className='font-bold'>₹{placedOrder.amount}</span>
                    </div>
                    <div className='border-t border-white/20 mt-4 pt-3'>
                        <p className='text-[10px] uppercase tracking-wider text-white/70 font-semibold'>Delivering to</p>
                        <p className='text-sm font-semibold mt-1'>{placedOrder.address.fullName}</p>
                        <p className='text-xs text-white/85 mt-1 leading-5'>
                            {placedOrder.address.line1}, {placedOrder.address.line2}, {placedOrder.address.city}, {placedOrder.address.state} - {placedOrder.address.pincode}
                        </p>
                        <p className='text-xs text-white/85 mt-2'>
                            <i className='fa-solid fa-truck-fast mr-2'></i>Expected delivery in 2-4 business days
                        </p>
                    </div>
                </div>

                <button className='mt-8 px-8 py-3 rounded bg-[#FEBF00] text-black font-bold text-sm cursor-pointer hover:bg-black hover:text-[#FEBF00] animate-fade-up [animation-delay:0.45s]' onClick={() => navigate('/')}>CONTINUE SHOPPING</button>
            </div>
        )
    }

    return (
        <div ref={pageRef} className='w-full h-screen overflow-auto bg-white'>
            <div className='hidden md:block'>
                <Navbar />
            </div>

            {/* Mobile Header */}
            <div className='md:hidden w-full p-5 flex items-center border-b border-[gray]'>
                <i className="fa-solid fa-angle-left mr-5 cursor-pointer" onClick={() => navigate('/cart')}></i>
                <p className='font-bold'>Checkout</p>
            </div>

            {loading
                ? <div className='w-full h-[70vh] flex justify-center items-center'>
                    <p className='text-sm font-semibold text-gray-500'>Loading your bag...</p>
                </div>
                : cart.length === 0
                    ? <div className='w-full h-[70vh] flex flex-col justify-center items-center px-5 md:pt-[100px]'>
                        <img src="https://rukminim2.flixcart.com/www/800/800/promos/16/05/2019/d438a32e-765a-4d8b-b4a6-520b560971e8.png?q=90" alt="" className='w-[200px]' />
                        <p className='font-bold mt-5'>Hey, your bag feels so light!</p>
                        <p className='text-sm mt-2 text-center'>Let’s add some items before checking out</p>
                        <button className='px-5 py-2 mt-5 rounded cursor-pointer font-bold text-sm bg-[#FEBF00] hover:bg-black hover:text-[#FEBF00]' onClick={() => navigate('/')}>START SHOPPING</button>
                    </div>
                    : <div className='w-full px-3 mt-10 pb-32 md:px-10 md:pb-10 md:pt-[100px] md:flex md:gap-8'>
                        {/* Address Form */}
                        <form id='checkout-form' onSubmit={handleSubmit} className='w-full md:w-[65%]'>
                            <div className='border border-[gray] rounded-lg p-5'>
                                <div className='border-b border-dashed border-[gray] pb-3'>
                                    <p className='font-bold text-base md:text-lg'>Delivery Address</p>
                                    <p className='text-xs text-gray-500 mt-1'>
                                        {hasSavedAddress
                                            ? 'Saved address loaded. You can edit it below.'
                                            : 'Add your address details to continue'}
                                    </p>
                                </div>

                                <div className='grid grid-cols-1 gap-4 mt-5 md:grid-cols-2'>
                                    <Field
                                        label='Full Name*'
                                        name='fullName'
                                        value={address.fullName}
                                        onChange={handleChange}
                                        placeholder='Enter your full name'
                                        error={errors.fullName}
                                    />
                                    <Field
                                        label='Mobile Number*'
                                        name='mobile'
                                        value={address.mobile}
                                        onChange={handleChange}
                                        placeholder='10-digit mobile number'
                                        error={errors.mobile}
                                        maxLength={10}
                                        inputMode='numeric'
                                    />
                                    <Field
                                        label='Pincode*'
                                        name='pincode'
                                        value={address.pincode}
                                        onChange={handleChange}
                                        placeholder='6-digit pincode'
                                        error={errors.pincode}
                                        maxLength={6}
                                        inputMode='numeric'
                                    />
                                    <Field
                                        label='Landmark (Optional)'
                                        name='landmark'
                                        value={address.landmark}
                                        onChange={handleChange}
                                        placeholder='Nearby landmark'
                                    />
                                    <div className='md:col-span-2'>
                                        <Field
                                            label='Address Line 1*'
                                            name='line1'
                                            value={address.line1}
                                            onChange={handleChange}
                                            placeholder='House no., building, apartment'
                                            error={errors.line1}
                                        />
                                    </div>
                                    <div className='md:col-span-2'>
                                        <Field
                                            label='Address Line 2*'
                                            name='line2'
                                            value={address.line2}
                                            onChange={handleChange}
                                            placeholder='Street, area, locality'
                                            error={errors.line2}
                                        />
                                    </div>
                                    <Field
                                        label='City*'
                                        name='city'
                                        value={address.city}
                                        onChange={handleChange}
                                        placeholder='Enter your city'
                                        error={errors.city}
                                    />
                                    <Field
                                        label='State*'
                                        name='state'
                                        value={address.state}
                                        onChange={handleChange}
                                        placeholder='Enter your state'
                                        error={errors.state}
                                    />
                                </div>

                                <div className='mt-5'>
                                    <p className='text-xs font-semibold text-gray-500'>Address Type</p>
                                    <div className='flex gap-3 mt-2'>
                                        {['Home', 'Work'].map((type) => (
                                            <button
                                                key={type}
                                                type='button'
                                                onClick={() => setAddress(prev => ({ ...prev, type }))}
                                                className={`px-5 py-2 rounded border text-xs font-bold cursor-pointer ${address.type === type
                                                    ? 'bg-[#292D35] text-white border-[#292D35]'
                                                    : 'border-[gray] text-gray-500'}`}
                                            >
                                                {type}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <div className='hidden md:flex justify-center items-center mt-5 py-3 bg-[#D1EDFF] rounded'>
                                <i className="fa-solid fa-truck-fast mr-2 text-sm text-[rgb(28,108,158)]"></i>
                                <p className='text-sm text-[rgb(28,108,158)] font-semibold'>This order is eligible for FREE SHIPPING</p>
                            </div>

                            <button type='submit' className='hidden md:block w-full mt-5 py-3 rounded cursor-pointer font-bold text-sm bg-[#FEBF00] hover:bg-black hover:text-[#FEBF00]'>
                                PLACE ORDER
                            </button>
                        </form>

                        {/* Order Summary */}
                        <div className='w-full md:w-[35%] mt-5 md:mt-0'>
                            <div className='border border-[gray] rounded-lg p-5'>
                                <div className='border-b border-dashed border-[gray] pb-4'>
                                    <p className='text-lg font-bold'>Order Summary</p>
                                    <div className='mt-3 flex flex-col gap-3 max-h-[220px] overflow-auto'>
                                        {cart.map((e) => (
                                            <div className='flex items-center gap-3' key={e.id}>
                                                <img src={e.mainImage} alt={e.title} className='w-[50px] h-[60px] object-cover rounded border border-[gray]' />
                                                <div className='flex-1 min-w-0'>
                                                    <p className='text-[11px] font-semibold truncate'>{e.title}</p>
                                                    <p className='text-[10px] text-gray-500 mt-1'>
                                                        Qty: {e.quantity || 1}
                                                        {e.category !== 'Mobile Cover' && e.size ? ` | Size: ${e.size}` : ''}
                                                    </p>
                                                </div>
                                                <p className='text-xs font-bold'>₹{e.price * (e.quantity || 1)}</p>
                                            </div>
                                        ))}
                                    </div>
                                    <p className='text-xs text-[#357BB4] font-bold mt-3 cursor-pointer' onClick={() => navigate('/cart')}>EDIT BAG</p>
                                </div>

                                <div>
                                    <p className='text-base font-semibold flex justify-between mt-2'>Subtotal <span className='font-bold'>₹{subtotal}</span></p>
                                    <p className='text-sm text-gray-500 mt-3 font-semibold flex justify-between'>Total MRP (Incl. of taxes) <span>₹{totalMrp}</span></p>
                                    <p className='text-sm text-gray-500 mt-3 font-semibold flex justify-between'>Bag Discount <span className='text-[green]'>-₹{totalDiscount}</span></p>
                                    <p className='text-sm text-gray-500 mt-3 font-semibold flex justify-between'>Delivery Fee <span className='text-[green]'>Free</span></p>
                                    <p className='border border-[green] rounded mt-5 w-full text-sm text-gray-500 font-semibold flex justify-center px-5 py-2 bg-green-100 text-gray-600'>Yayy! You get <span className='ml-1 mr-1 font-bold text-green-600'>FREE delivery</span> on this order</p>
                                </div>

                                <div className='flex justify-evenly items-center mt-10 mb-5'>
                                    <div className='flex flex-col justify-center items-center'>
                                        <img src={quality} alt="" className='w-[70px]' />
                                        <p className='text-xs font-bold text-gray-500 text-center mt-5'>100% GENUINE<br />PRODUCT</p>
                                    </div>
                                    <div className='flex flex-col justify-center items-center'>
                                        <img src={security} alt="" className='w-[70px]' />
                                        <p className='text-xs font-bold text-gray-500 text-center mt-5'>100% SECURE<br />PAYMENT</p>
                                    </div>
                                    <div className='flex flex-col justify-center items-center'>
                                        <img src={returnpolicy} alt="" className='w-[70px]' />
                                        <p className='text-xs font-bold text-gray-500 text-center mt-5'>EASY RETURNS &<br />INSTANT REFUNDS</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
            }

            {/* Mobile Sticky Bar */}
            {!loading && cart.length > 0 &&
                <div className='md:hidden fixed bottom-0 left-0 w-full z-[2]'>
                    <div className='flex justify-center items-center py-2 bg-[green]'>
                        <img src={cartSave} alt="" className='w-[20px] mr-2' />
                        <p className='text-sm text-white'>You are saving <span className='font-bold'>₹{totalDiscount}</span> on this order</p>
                    </div>
                    <div className='w-full bg-white flex justify-between items-center px-5 py-2 border-t border-[gray]'>
                        <p className='font-bold'>₹{subtotal}</p>
                        <button type='submit' form='checkout-form' className='px-15 py-2 rounded cursor-pointer font-bold text-sm bg-[#FEBF00] hover:bg-black hover:text-[#FEBF00]'>PLACE ORDER</button>
                    </div>
                </div>
            }

            <ToastContainer transition={Slide} autoClose={2000} hideProgressBar={false} newestOnTop={false} closeOnClick rtl={false} pauseOnFocusLoss draggable pauseOnHover theme="dark" />
        </div>
    )
}

export default Checkout
