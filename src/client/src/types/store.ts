import type { Avatar, User } from "./user"
import type { 
    Address,
    Analysis, 
    Brand, 
    Cart, 
    Category, 
    ChatMessage, 
    Comment, 
    DepositMethod, 
    ImportReceipt, 
    Order, 
    OrderItems, 
    PendingOrder, 
    Post, 
    Product, 
    QrOrder, 
    Reservation, 
    RevenueLast6Month, 
    Review, 
    ShippingAddress, 
    StockVariant, 
    TopCustomer, 
    UnsoldProduct, 
    Variant, 
    Voucher,
    FavoriteItem
} from "./other"
import type { Supplier } from "./other"

export interface AuthState {
    accessToken: string | null;
    user: User | null;
    loading: boolean;

    register: (
        username: string,
        email: string,
        password: string,
        fullName: string
    ) => Promise<boolean>;
    login: (
        username: string,
        password: string
    ) => Promise<boolean>;
    logout: () => Promise<void>;
    fetchMe: () => Promise<void>;
    refresh: () => Promise<void>;
    clearState: () => void;
    setUser: (user: User) => void;
}

export interface CategoryState {
    categories: Category[];
    categoriesAdmin: Category[];
    total: number;
    categoryLoading: boolean;
    getCategoriesUser: () => Promise<void>;
    getCategories: (
        page: number
    ) => Promise<void>;
    createCategory: (
        name: string,
        description: string,
        parentId: string,
        image: FileList
    ) => Promise<void>;
    updateCategory: (
        categoryId: string,
        name: string,
        description: string,
        image: File,
        status: string
    ) => Promise<void>;
    deleteCategory: (categoryId: string) => Promise<void>;
}

export interface SupplierState {
    suppliers: Supplier[];
    total: number;
    supplierLoading: boolean;

    getSupplier: (page: number) => Promise<void>;
    getSupplierByUser: () => void;
    createSupplier: (
        name: string,
        email: string,
        phone: string,
        province: string,
        ward: string,
        detail: string
    ) => Promise<void>;
}

export interface AnalysisState {
    analysis: {
        '1_day': Analysis,
        '7_day': Analysis,
        '30_day': Analysis,
        'all_time': Analysis
    };
    orderStatus: {
        pending: number;
        confirmed: number;
        processing: number;
        delivered: number;
        canceled: number;
    };
    topProducts: {
        '1_day': [],
        '7_day': [],
        '30_day': [],
        'all_time': []
    };
    revenueLast6Month: RevenueLast6Month[];
    outOfStock: StockVariant[];
    lowStock: StockVariant[];
    pendingOrders: PendingOrder[];
    analysisLoading: boolean;
    unsoldProducts: UnsoldProduct[];
    topCustomers: TopCustomer[];

    getAnalysis: () => void;
    getOrderStatus: () => void;
    getTopProducts: () => void;
    getLowStock: () => void;
    getPendingOrder: () => void;
    getRevenueLast6Month: () => void;
    getUnsoldProducts: (page: number, days: number, categoryId: string) => Promise<number>;
    getTopCustomers: () => void;
}

export interface BrandState {
    brands: Brand[];
    total: number;
    brandLoading: boolean;

    getBrand: (page: number) => void;
    createBrand: (
        name: string,
        description: string,
        logo: FileList
    ) => Promise<void>;
    updateBrand: (
        brandId: string,
        name: string,
        description: string,
        logo: FileList,
        status: string
    ) => Promise<void>;
    deleteBrand: (brandId: string) => Promise<void>;
    getBrandByUser: () => void;
}

interface ProductSlug {
    product: Product;
    related: Product[];
}

export interface ProductState {
    products: Product[];
    total: number;
    productLoading: boolean;

    getProduct: (slug: string | undefined, params: Record<string, string>) => Promise<void>;
    getAllProduct: (page: number, name: string) => void;
    getProductByAdmin: () => void;
    getProductById: (productId: string) => void;
    getProductBySlug: (slug: string) => Promise<ProductSlug>;
    countViewProduct: (productId: string) => void;
    createProduct: (
        categoryId: string,
        brandId: string,
        name: string,
        description: string,
        images: FileList,
        variants: Variant[]
    ) => Promise<void>;
    addVariant: (productId: string, variant: Variant) => Promise<boolean>;
    updateVariant: (productId: string, variant: Variant) => Promise<boolean>;
    updateMainVariant: (productId: string, variant: Variant) => Promise<void>;
    updateMainImage: (productId: string, image: Avatar) => Promise<void>;
    addImage: (productId: string, files: FileList) => Promise<void>;
    updateProduct: (
        productId: string,
        name: string,
        categoryId: string,
        brandId: string,
        description: string
    ) => Promise<void>;
    deleteImage: (productId: string, publicId: string) => Promise<void>;
    deleteVariant: (
        productId: string,
        variantId: string
    ) => Promise<void>;
    deleteProduct: (productId: string) => Promise<void>;
}

export interface ImportReceiptState {
    importReceipts: ImportReceipt[];
    total: number;
    importLoading: boolean;

    createImportReceipt: (
        supplierId: string,
        items: [],
        note: string
    ) => Promise<boolean>;
    getImport: (page: string, search: string) => void;
}

export interface OrderState {
    orders: Order[];
    total: number;
    orderLoading: boolean;

    getOrderByAdmin: (page: number, search: string, status: string) => void;
    updateOrderStatus: (orderId: string, status: string) => Promise<void>;
    updatePaymentStatus: (orderId: string, paymentStatus: string) => void;
    deleteOrder: (orderId: string) => void;

    // user
    createOrder: (
        userId: string | null,
        address: ShippingAddress,
        items: OrderItems[],
        voucherId: string,
        paymentMethod: string

    ) => Promise<boolean | QrOrder | undefined> ;
}

interface PostResponse {
    post: Post;
    related: Post[]
}

export interface PostState {
    posts: Post[];
    total: number;
    postLoading: boolean;

    getAllPost: (page: number) => void;
    createPost: (title: string, content: string, thumbnail: FileList, tags: string) => Promise<boolean>;
    updatePost: (postId: string, title: string, content: string, status: string, thumbnail: FileList, tags: string) => Promise<boolean>;
    deletePost: (postId: string) => Promise<void>;
    getAllPostUser: (page: number, tag: string) => void;
    getPostBySlug: (slug: string) => Promise<PostResponse>;
    increaseCountView: (postId: string) => void;
    likePost: (postId: string) => Promise<Post>;
    dislikePost: (postId: string) => Promise<Post>;
}

export interface VoucherState {
    vouchers: Voucher[];
    total: number;
    voucherLoading: boolean;

    getAllVoucher: (page: number) => void;
    getVoucher: () => void;
    createVoucher: (
        code: string,
        name: string,
        description: string,
        disCountType: string,
        discountValue: number,
        minOrderValue: number,
        startDate: Date | null,
        endDate: Date | null,
        totalQuantity: number
    ) => Promise<boolean>;
    updateVoucher: (
        voucherId: string,
        code: string,
        name: string,
        description: string,
        disCountType: string,
        discountValue: number,
        minOrderValue: number,
        startDate: Date,
        endDate: Date,
        totalQuantity: number,
        status: string,
    ) => Promise<boolean>;
    deleteVoucher: (voucherId: string) => Promise<void>;
}

export interface ReviewState {
    reviews: Review[];

    getReviewOfProduct: (productId: string) => void;
    likeReview: (reviewId: string) => void;
    dislikeReview: (reviewId: string) => void;
    createReview: (productId: string, rating: number, content: string) => Promise<void>;
    deleteReview: (reviewId: string) => void;
    deleteReviewForMe: (reviewId: string) => void;
}

export interface CartState {
    carts: Cart | null;
    cartLoading: boolean;

    addToCart: (
        productId: string,
        sku: string,
        color: string, 
        quantity: number
    ) => Promise<void>;
    getProductFromCart: () => void;
    updateQuantity: (
        sku: string,
        color: string,
        quantity: number
    ) => Promise<void>;
    deleteProductFromCart: (sku: string, color: string) => void;
}

export interface UserState {
    users: User[];
    orders: Order[];
    total: number;
    userLoading: boolean;
    
    updateProfile: (
        fullName: string,
        phone: string,
        address: Address
    ) => Promise<void>;
    changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
    getOrderByUser: (status: string) => void;
    cancelOrder: (orderId: string) => void;

    // admin
    getAllUser: (page: number, name: string) => void;
    blockUser: (userId: string) => void;
}

export interface CommentState {
    comments: Comment[];

    getCommentOfPost: (postId: string) => void;
    createComment: (content: string, postId: string) => void;
    deleteCommentForMe: (commentId: string) => void;
    deleteComment: (commentId: string) => void;
}

export interface ChatBotState {
    messages: ChatMessage[];
    chatLoading: boolean;

    clearChatState: () => void;
    addMessage: (message: string, sender: string) => void;
    fetchMessage: () => void;
    createMessage: (userId: string, message: string) => void;
    refreshChat: () => void;
}

export interface ReservationState {
    reservations: Reservation[];
    total: number;

    createReservation: (
        fullName: string,
        phone: string,
        email: string,
        productName: string,
        storage: string,
        color: string,
        note: string
    ) => Promise<Reservation>;
    getReservations: (page: number, status: string, paymentStatus?: string) => Promise<void>;
    updateReservationStatus: (reservationId: string, status: string, cancelReason?: string) => Promise<void>;
    confirmDeposit: (reservationId: string, method: DepositMethod, transactionId?: string) => Promise<void>;
    markRefunded: (reservationId: string) => Promise<void>;
}

export type FavoriteState = {
    favorites: FavoriteItem[];
    loading: boolean;
    pendingIds: string[];

    fetchFavorites: () => Promise<void>;
    toggleFavorite: (productId: string, variantId: string) => Promise<void>;
    removeFavorite: (favoriteId: string) => Promise<void>;
    clearFavorites: () => void; // gọi khi đăng xuất
};