import type { Avatar } from "./user";

interface Address {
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
    children: Category[];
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

interface Specification {
    group: string;
    attributes: Attribute[]
}

export interface Variant {
    sku: string;
    color: string;
    storage: string;
    ram: string;
    price: number;
    salePrice: number;
    quantity: number;
    isActive: boolean;
    main: boolean;
    specifications: Specification[]
}