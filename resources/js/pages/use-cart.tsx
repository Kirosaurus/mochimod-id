import { CartItem, Product } from "@/types";
import { useMemo, useReducer } from "react";

type cartAction = 
    | {type: "ADD"; product: Product}
    | {type: "REMOVE"; productId: number}
    | {type: "SET_QTY"; productId: number, quantity: number}
    | {type: "CLEAR";}

    function cartReducer(state:CartItem[], action:cartAction): CartItem[] {
        switch (action.type) {
            case "ADD":
                {
                    if (action.product.stock <= 0) {
                        return state;
                    }

                    const existing = state.find(i => i.product.id === action.product.id)
                    if (existing) {
                        if (existing.quantity >= action.product.stock) {
                            return state;
                        }

                        return state.map(i =>
                            i.product.id === action.product.id
                            ? {...i, product: action.product, quantity: i.quantity + 1}
                            : i
                        )
                    }
                    return [...state, {product: action.product, quantity: 1}]
                }

            case "REMOVE":
                return state.filter(i => i.product.id !== action.productId)

            case "SET_QTY":
                {
                    if (action.quantity <= 0) {
                        return state.filter(i => i.product.id !== action.productId)
                    }
                    return state.flatMap(i => {
                        if (i.product.id !== action.productId) {
                            return [i];
                        }

                        if (i.product.stock <= 0) {
                            return [];
                        }

                        return [{
                            ...i,
                            quantity: Math.min(action.quantity, i.product.stock),
                        }];
                    })
                }

            case "CLEAR":
                return [];

            default:
                return state
        }
    }

    export function useCart() {
        const [items, dispatch] = useReducer(cartReducer, []);

        const subTotal = useMemo(
            () => items.reduce((sum, i) => sum + parseFloat(i.product.price) * i.quantity, 0),
            [items]
        )

        return {
            items,
            subTotal,
            addItem: (product: Product) => dispatch({type: "ADD", product}),
            removeItem: (productId: number) => dispatch({type: "REMOVE", productId}),
            setQuantity: (productId: number, quantity: number) => dispatch({type: "SET_QTY", productId, quantity}),
            clear: () => dispatch({type: 'CLEAR'})
        }
    }