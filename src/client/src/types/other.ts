import type { Avatar } from "./user";

export interface Address {
    province: string;
    ward: string;
    detail: string;
}

interface Avatar {
    url: string;
    publicId: string
}

export interface Category {
    _id: string;
    parentId: string;
    name: string;
    description: string;
    image: Avatar;
    slug: string;
    status: string;
    productCount: number;
    totalProductCount: number;
    children?: Category[];
}

export interface Supplier {
    _id: string;
    name: string;
    email: string;
    phone: string;
    address: Address;
    status: string;
}

export interface Analysis {
    count_products: number
    count_users: number
    count_orders: number
    revenue: number
}

export interface StockVariant {
    productId: string
    name: string
    image: {
        url: string
    }
    sku: string
    color?: string
    storage?: string
    ram?: string
    quantity: number
}

export interface PendingOrder {
    _id: string;
    orderCode: string;
    userId: {
        fullName: string;
        avatar: {
            url: string;
            publicId: string
        }
    }; 
    items: { quantity: number }[]
    finalPrice: number;
    paymentMethod: string;
    createdAt: string;
}

export interface RevenueLast6Month {
    month: Date;
    revenue: number;
    totalOrders: number;
}

export interface UnsoldProduct {
    _id: string;
    categoryId: {
        _id: string;
        name: string;
    },
    brandId: {
        _id: string;
        name: string;
    },
    name: string;
    slug: string;
    image: {
        url: string;
        publicId: string;
    }
    soldCount: number;
    createdAt: Date;
    totalStock: number;
    stockValue: number;
}

export interface TopCustomer {
    _id: string;
    totalOrders: number;
    totalSpent: number;
    user: [{
        _id: string;
        email: string;
        fullName: string;
    }]
}

export interface Brand {
    _id: string;
    name: string;
    description: string;
    logo: Avatar;
    slug: string;
    status: string;
}

interface Attribute {
    key: string;
    value: string;
} 

export interface Specification {
    group: string;
    attributes: Attribute[]
}

export interface Variant {
    _id: string;
    sku: string;
    attributes: [
        {
            color: string,
            stock: number
        }
    ]
    storage: string;
    ram: string;
    price: number;
    salePrice: number;
    status: string;
    main: boolean;
    specifications: Specification[]
}

export interface Product {
    _id: string;
    categoryId: string;
    brandId: string;
    supplierId: string;
    name: string;
    description: string;
    slug: string;
    image: Avatar;
    images: Avatar[];
    variants: Variant[];
    countView: number;
    soldCount: number;
    ratingCount: number;
    ratingAvg: number;
    hot: boolean;
}

interface ImportItems {
    sku: string;
    color: string;
    quantity: number;
    importPrice: number;
    total: number
}

export interface ImportReceipt {
    _id: string;
    code: string;
    supplierId: string;
    items: ImportItems[];
    note: string;
    total: number;
    createdAt: Date;
}

export interface ShippingAddress {
    fullName: string;
    phone: string;
    province: string;
    ward: string;
    detail: string;
}

export interface OrderItems {
    _id: string;
    productId: string;
    sku: string;
    color: string;
    name: string;
    image: string;
    price: number;
    quantity: number;
}

export interface OrderVoucher {
    voucherId: string;
    code: string;
    discount: string
}

export interface Order {
    _id: string;
    userId: string;
    orderCode: string;
    shippingAddress: ShippingAddress;
    items: OrderItems[];
    totalPrice: number;
    shippingFee: number;
    voucher: string | null;
    finalPrice: number;
    paymentMethod: string;
    paymentStatus: string;
    status: string;
    createdAt: string;
}

export interface Post {
    _id: string;
    authorId: {
        avatar: Avatar;
        fullName: string;
    }
    title: string;
    content: string;
    thumbnail: Avatar | null;
    viewCount: number;
    tags: string[];
    likeBy: string[];
    dislikeBy: string[];
    slug: string;
    status: string;
    createdAt: string;
}

export interface Voucher {
    _id: string;
    code: string;
    name: string;
    description: string;
    disCountType: string;
    discountValue: number;
    minOrderValue: number;
    startDate: Date;
    endDate: Date;
    totalQuantity: number;
    status: string;
    createdAt: Date;
}

export interface Review {
    _id: string;
    reviewBy: {
        _id: string;
        avatar: null | Avatar;
        fullName: string;
    },
    rating: number;
    content: string;
    dislikeBy: string[];
    likeBy: string[];
    createdAt: Date;
}

export interface ItemCart {
    productId: string;
    sku: string;
    color: string;
    quantity: number;
}

export interface Cart {
    _id: string;
    userId: string;
    items: ItemCart[];
}

export interface Comment {
    _id: string;
    postId: string;
    commentBy: {
        _id: string;
        avatar: null | Avatar;
        fullName: string;
    };
    content: string;
    createdAt: Date;
}

export interface ChatProduct {
    slug: string
    name: string
    image?: string
    sku: string
    variantLabel?: string
    price: number
    salePrice: number | null
}

export interface ChatMessage {
    _id: string;
    userId: string;
    sessionId: string;
    message: string;
    sender: 'user' | 'bot';
    products?: ChatProduct[];
    requestUrl?: string;
}

export interface Slide {
    _id: string;
    title: string;
    image: Avatar;
    link: string;
    displayOrder: number
}

export interface QrOrder {
    orderId: string
    orderCode: string
    amount: number
    qrUrl: string
}

export interface Reservation {
    _id: string;
    fullName: string;
    phone: string;
    email: string;
    productName: string;
    storage: string;
    color: string;
    note: string;
    status: "pending" | "contacted" | "confirmed" | "cancelled";
    createdAt: string;
}

export type PaymentStatus = "unpaid" | "paid" | "failed" | "refund_pending" | "refunded" | "forfeited"
export type DepositMethod = "bank_transfer" | "cash"

export interface ReservationInput {
    fullName: string
    phone: string
    email: string
    productName: string
    storage: string
    color: string
    note: string
}

export interface Reservation extends ReservationInput {
    _id: string
    code?: string
    depositAmount?: number
    productPrice?: number | null
    payment?: { status: PaymentStatus; method?: string; transactionId?: string; paidAt?: string; refundedAt?: string }
    status: "pending" | "contacted" | "confirmed" | "completed" | "cancelled"
    cancelReason?: string
    expiresAt?: string
    createdAt: string
}

export type FavoriteItem = {
    _id: string;
    productId: string;
    variantId: string;
    productName: string;
    slug: string;
    image?: string;
    category: unknown;
    variant?: { _id: string; price: number; salePrice?: number; sku: string };
};