
import {
    createContext,
    useContext,
    useEffect,
    useState
} from "react";

const CartContext = createContext();

export function CartProvider({ children }) {
    const [cartItems, setCartItems] = useState(() => {
        try {
            const savedCart = localStorage.getItem("saleschatbot_cart");

            return savedCart ? JSON.parse(savedCart) : [];
        } catch (error) {
            console.error("Lỗi đọc giỏ hàng:", error);
            return [];
        }
    });

    useEffect(() => {
        localStorage.setItem(
            "saleschatbot_cart",
            JSON.stringify(cartItems)
        );
    }, [cartItems]);

    const addToCart = (product, quantity = 1) => {
        setCartItems((currentItems) => {
            const existingItem = currentItems.find(
                (item) => item.ProductID === product.ProductID
            );

            if (existingItem) {
                return currentItems.map((item) =>
                    item.ProductID === product.ProductID
                        ? {
                            ...item,
                            Quantity: Math.min(
                                item.Quantity + quantity,
                                product.StockQuantity
                            )
                        }
                        : item
                );
            }

            return [
                ...currentItems,
                {
                    ...product,
                    Quantity: Math.min(quantity, product.StockQuantity)
                }
            ];
        });
    };

    const updateQuantity = (productId, quantity) => {
        setCartItems((currentItems) =>
            currentItems.map((item) =>
                item.ProductID === productId
                    ? {
                        ...item,
                        Quantity: Math.max(
                            1,
                            Math.min(quantity, item.StockQuantity)
                        )
                    }
                    : item
            )
        );
    };

    const removeFromCart = (productId) => {
        setCartItems((currentItems) =>
            currentItems.filter(
                (item) => item.ProductID !== productId
            )
        );
    };

    const clearCart = () => {
        setCartItems([]);
    };

    const cartCount = cartItems.reduce(
        (total, item) => total + item.Quantity,
        0
    );

    const cartTotal = cartItems.reduce(
        (total, item) => total + item.Price * item.Quantity,
        0
    );

    return (
        <CartContext.Provider
            value={{
                cartItems,
                cartCount,
                cartTotal,
                addToCart,
                updateQuantity,
                removeFromCart,
                clearCart
            }}
        >
            {children}
        </CartContext.Provider>
    );
}

export function useCart() {
    return useContext(CartContext);
}
