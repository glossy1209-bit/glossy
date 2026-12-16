import {createContext,useContext,useEffect,useMemo,useState} from 'react';
import api from '../services/api';
const ShopContext=createContext(null);
export function ShopProvider({children}){
 const [products,setProducts]=useState([]);const [cart,setCart]=useState(()=>JSON.parse(localStorage.getItem('tgc_cart')||'[]'));const [wishlist,setWishlist]=useState(()=>JSON.parse(localStorage.getItem('tgc_wishlist')||'[]'));const [loading,setLoading]=useState(true);
 const refresh=async()=>{try{const {data}=await api.get('/products');setProducts(data);}catch(e){console.error('Could not load products:',e.message);}finally{setLoading(false);}};
 useEffect(()=>{refresh();},[]);useEffect(()=>localStorage.setItem('tgc_cart',JSON.stringify(cart)),[cart]);useEffect(()=>localStorage.setItem('tgc_wishlist',JSON.stringify(wishlist)),[wishlist]);
 const add=(product)=>setCart(old=>{const found=old.find(x=>x.product._id===product._id);return found?old.map(x=>x.product._id===product._id?{...x,quantity:x.quantity+1}:x):[...old,{product,quantity:1}];});
 const update=(id,quantity)=>setCart(old=>quantity<1?old.filter(x=>x.product._id!==id):old.map(x=>x.product._id===id?{...x,quantity}:x));
 const toggleWish=id=>setWishlist(old=>old.includes(id)?old.filter(x=>x!==id):[...old,id]);
 const value=useMemo(()=>({products,loading,refresh,cart,add,update,wishlist,toggleWish,cartCount:cart.reduce((s,x)=>s+x.quantity,0),subtotal:cart.reduce((s,x)=>s+x.product.price*x.quantity,0)}),[products,loading,cart,wishlist]);
 return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}
export const useShop=()=>useContext(ShopContext);
