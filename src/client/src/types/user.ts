export interface Avatar {
    url: string;
    publicId: string;
}

interface Address {
    province: string;
    ward: string;
    detail: string;
}

export interface User {
    _id: string;
    username: string;
    password: string;
    email: string;
    fullName: string;
    phone: string;
    avatar: Avatar | null;
    address: Address | null;
    role: 'user' | 'admin';
    createdAt?: string;
    updatedAt?: string;
}