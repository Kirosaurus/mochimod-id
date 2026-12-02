import { CartItem, Product } from "@/types";

const productImageByName: Record<string, string> = {
    "Mochi Cokelat": "/images/products/mochi-cokelat.jpg",
    "Mochi Stroberi": "/images/products/mochi-stroberi.jpg",
    "Mochi Matcha": "/images/products/mochi-matcha.jpg",
    "Mochi Taro": "/images/products/mochi-taro.jpg",
    "Mochi Mangga": "/images/products/mochi-mangga.jpg",
    "Mochi Keju": "/images/products/mochi-keju.jpg",
    "Jus Jeruk": "/images/products/jus-jeruk.jpg",
    "Jus Mangga": "/images/products/jus-mangga.jpg",
    "Jus Alpukat": "/images/products/jus-alpukat.jpg",
    "Jus Stroberi": "/images/products/jus-stroberi.jpg",
};

interface props {
    products: Product[];
    cartItems?: CartItem[];
    onAdd: (product: Product) => void;
}

export default function ProductGrid({
    products,
    cartItems = [],
    onAdd,
}: props) {
    if (products.length === 0) {
        return (
            <div className="flex flex-1 items-center justify-center text-muted-foreground">
                Tidak ada produk yang tersedia
            </div>
        );
    }

    const cartQuantityByProductId = new Map(
        cartItems.map((item) => [item.product.id, item.quantity]),
    );

    const sortedProducts = [...products].sort((a, b) => {
        const aOutOfStock = a.stock <= 0 ? 1 : 0;
        const bOutOfStock = b.stock <= 0 ? 1 : 0;
        return aOutOfStock - bOutOfStock;
    });

    return (
        <div className="w-full overflow-x-auto no-scrollbar">
            <div className="grid grid-cols-[repeat(auto-fill,minmax(140px,1fr))] gap-3 p-[2px] sm:grid-cols-[repeat(auto-fill,minmax(160px,1fr))] sm:gap-4">
                {sortedProducts.map((product) => {
                    const isOutOfStock = product.stock <= 0;
                    const inCartQuantity =
                        cartQuantityByProductId.get(product.id) ?? 0;
                    const isStockLimitReached =
                        !isOutOfStock && inCartQuantity >= product.stock;
                    const isDisabled = isOutOfStock || isStockLimitReached;

                    const stockBadgeClassName = isOutOfStock
                        ? "bg-warning-bg text-warning"
                        : product.stock <= 10
                          ? "bg-amber-50 text-amber-700"
                          : "bg-success-bg text-success";

                    return (
                        <button
                            key={product.id}
                            type="button"
                            disabled={isDisabled}
                            aria-disabled={isDisabled}
                            onClick={() => {
                                if (isDisabled) {
                                    return;
                                }
                                onAdd(product);
                            }}
                            className={`flex h-full min-w-0 flex-col justify-between w-full rounded-[12px] p-2.5 sm:p-[12px] text-left border border-gray-200 shadow-[0px_1px_10px_0px_var(--color-gray-200)] duration-300 ease-in-out ${
                                isOutOfStock
                                    ? "bg-slate-50 opacity-60 cursor-not-allowed"
                                    : isStockLimitReached
                                      ? "bg-white opacity-75 cursor-not-allowed"
                                      : "bg-white hover:translate-y-[-2px] hover:border-accent active:scale-[0.98] cursor-pointer"
                            }`}
                        >
                            <div className="flex flex-col gap-[4px]">
                                <div className="w-full aspect-[4/3] shrink-0 rounded-[8px] bg-slate-100 overflow-hidden flex items-center justify-center border border-slate-100">
                                    <img
                                        src={
                                            product.image
                                                ? product.image.startsWith("/")
                                                    ? product.image
                                                    : `/storage/${product.image}`
                                                : productImageByName[
                                                      product.name
                                                  ]
                                        }
                                        alt={product.name}
                                        className={`w-full h-full object-cover ${
                                            isOutOfStock ? "grayscale" : ""
                                        }`}
                                        onError={(event) => {
                                            event.currentTarget.style.display =
                                                "none";
                                            event.currentTarget.parentElement?.classList.add(
                                                "bg-orange-50",
                                            );
                                        }}
                                    />
                                </div>
                                <div className="flex flex-row flex-wrap w-full items-center justify-between gap-1">
                                    <div
                                        className={`flex flex-row w-auto rounded-[8px] py-[2px] px-[6px] ${stockBadgeClassName}`}
                                    >
                                        <p className="font-bold text-small">
                                            {isOutOfStock
                                                ? "Stok Habis"
                                                : `Stok : ${product.stock}`}
                                        </p>
                                    </div>
                                    {isStockLimitReached && (
                                        <span className="rounded-[8px] bg-slate-200 px-[6px] py-[2px] text-[11px] font-semibold text-slate-600">
                                            Maks.
                                        </span>
                                    )}
                                </div>
                                <div className="flex min-h-[2.75rem] sm:min-h-[4.5rem]">
                                    <p className="font-bold text-sm sm:text-normal text-left line-clamp-2 sm:line-clamp-3">
                                        {product.name}
                                    </p>
                                </div>
                            </div>
                            <div className="flex min-h-[2.75rem] sm:min-h-[4.5rem]">
                                <p className="font-bold text-sm sm:text-normal text-left line-clamp-2 sm:line-clamp-3">
                                    {product.name}
                                </p>
                            </div>
                        </div>
                        <div>
                            <div className="h-[1px] bg-gray-200 mb-[8px]"></div>
                            <div className="flex flex-row gap-2 sm:gap-[14px] justify-between">
                                <div className="flex flex-col text-left">
                                    <p className="text-small text-slate-500">
                                        Harga
                                    </p>
                                    <p className="text-sm sm:text-normal font-bold text-nowrap text-slate-800">
                                        Rp{" "}
                                        {Math.floor(Number(product.price)).toLocaleString("id-ID")}
                                    </p>
                                </div>
                            </div>
                        </button>
                    );
                })}
            </div>
        </div>
    );
}