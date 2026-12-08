# 5.2. Phân tích các collection trong ERD FITZY

Các bảng dưới đây mô tả schema Mongoose hiện tại trong `FITZY-API/src/models`. FITZY dùng MongoDB nên đây là **collection/document**, không phải bảng SQL. `ObjectId ref` là tham chiếu logic do ứng dụng dùng; MongoDB không tự áp ràng buộc foreign key như SQL.

## Quy ước

- **Type** là kiểu dữ liệu Mongoose/BSON. `Number` được lưu dạng BSON Double; `Date` dùng BSON Date; `ObjectId` có kích thước 12 byte.
- **Length** là giới hạn được khai báo trong schema. Chuỗi không có `maxlength` ghi “Không giới hạn trong schema”; kích thước document thực tế còn chịu giới hạn BSON của MongoDB.
- **Not null**: `✓` nghĩa là schema có `required: true`; `✗` nghĩa là có thể vắng mặt; `Mặc định` là Mongoose gán giá trị mặc định; `Tự sinh` là trường do Mongoose tự tạo.
- **Key**: `PK` là khóa chính `_id`; `FK` là tham chiếu ObjectId; `UQ` là unique; `IDX` là trường được đánh index.
- Mỗi document có `_id` kiểu ObjectId tự sinh. Các subdocument dùng Mongoose Schema như `Address`, `Variant`, `OrderItem` cũng có `_id`; `StatusHistory` và `Change` khai báo `_id: false`. `shipping` là object lồng thông thường nên không có `_id` riêng.
- Mongoose mặc định lưu thêm `__v` (version key) trên document; trường này không lặp lại trong từng bảng. `Users.toJSON()` ẩn `__v` khi serialize, nhưng document MongoDB vẫn có thể chứa nó.
- Dấu `[]` biểu thị mảng. Các đường dẫn như `items[].product` là thuộc tính trong subdocument, không phải collection riêng.

## 5.2.1. Collection Users

Lưu hồ sơ khách hàng và quản trị viên. Admin không có collection riêng; quyền được xác định bằng `role`.

| No. | Name | Type | Length | Not null | Key | Ghi chú |
|---:|---|---|---|---|---|---|
| 1 | `_id` | ObjectId | 12 byte | Tự sinh | PK | Mã document người dùng. |
| 2 | `name` | String | Tối đa 80 | ✓ |  | Bắt buộc; tên hiển thị. |
| 3 | `email` | String | Không giới hạn trong schema | ✓ | UQ, IDX | Bắt buộc, chữ thường, trim, duy nhất. |
| 4 | `firebaseUid` | String | Không giới hạn trong schema | ✗ | UQ, sparse | ID Firebase; không chọn mặc định khi truy vấn. |
| 5 | `passwordHash` | String | Không giới hạn trong schema | ✗ |  | Hash mật khẩu đăng nhập web; không chọn mặc định khi truy vấn. |
| 6 | `phone` | String | Không giới hạn trong schema | Mặc định `""` |  | Số điện thoại. |
| 7 | `addresses[]` | Array<Object> | Thay đổi | Mặc định `[]` |  | Mảng địa chỉ nhúng trong document User. Chi tiết ở các dòng 14–22. |
| 8 | `role` | String | Enum | Mặc định `customer` |  | Giá trị `customer` hoặc `admin`. |
| 9 | `isBlocked` | Boolean | 1 byte | Mặc định `false` |  | Trạng thái khóa tài khoản. |
| 10 | `blockReason` | String | Không giới hạn trong model | Mặc định `""` |  | Lý do khóa; API kiểm tra tối đa 500 ký tự. |
| 11 | `blockedAt` | Date | 8 byte | Mặc định `null` |  | Thời điểm khóa. |
| 12 | `createdAt` | Date | 8 byte | Tự sinh |  | Mongoose timestamps. |
| 13 | `updatedAt` | Date | 8 byte | Tự sinh |  | Mongoose timestamps. |
| 14 | `addresses[]._id` | ObjectId | 12 byte | Tự sinh | ID con | ID subdocument địa chỉ, không phải PK của collection riêng. |
| 15 | `addresses[].label` | String | Không giới hạn trong schema | Mặc định `"Nhà riêng"` |  | Nhãn địa chỉ. |
| 16 | `addresses[].recipient` | String | Không giới hạn trong schema | ✗ |  | Người nhận. |
| 17 | `addresses[].phone` | String | Không giới hạn trong schema | ✗ |  | Số điện thoại nhận hàng. |
| 18 | `addresses[].line1` | String | Không giới hạn trong schema | ✗ |  | Địa chỉ chi tiết. |
| 19 | `addresses[].ward` | String | Không giới hạn trong schema | ✗ |  | Phường/xã. |
| 20 | `addresses[].district` | String | Không giới hạn trong schema | ✗ |  | Quận/huyện. |
| 21 | `addresses[].city` | String | Không giới hạn trong schema | ✗ |  | Tỉnh/thành phố. |
| 22 | `addresses[].isDefault` | Boolean | 1 byte | Mặc định `false` |  | Địa chỉ mặc định. |

## 5.2.2. Collection Categories

Lưu danh mục sản phẩm; một danh mục có thể được nhiều sản phẩm tham chiếu.

| No. | Name | Type | Length | Not null | Key | Ghi chú |
|---:|---|---|---|---|---|---|
| 1 | `_id` | ObjectId | 12 byte | Tự sinh | PK | Mã danh mục. |
| 2 | `name` | String | Không giới hạn trong schema | ✓ | UQ | Tên danh mục; bắt buộc, trim, duy nhất. |
| 3 | `slug` | String | Không giới hạn trong schema | ✓ | UQ | Slug; bắt buộc và duy nhất. |
| 4 | `description` | String | Không giới hạn trong schema | Mặc định `""` |  | Mô tả danh mục. |
| 5 | `image` | String | Không giới hạn trong schema | Mặc định `""` |  | Đường dẫn ảnh danh mục. |
| 6 | `status` | String | Enum | Mặc định `active` |  | `active` hoặc `hidden`. |
| 7 | `createdAt` | Date | 8 byte | Tự sinh |  | Mongoose timestamps. |
| 8 | `updatedAt` | Date | 8 byte | Tự sinh |  | Mongoose timestamps. |

## 5.2.3. Collection Products

Lưu thông tin sản phẩm. Size, màu và tồn kho nằm trong mảng `variants[]` nhúng; mỗi sản phẩm tham chiếu một danh mục.

| No. | Name | Type | Length | Not null | Key | Ghi chú |
|---:|---|---|---|---|---|---|
| 1 | `_id` | ObjectId | 12 byte | Tự sinh | PK | Mã sản phẩm. |
| 2 | `name` | String | Tối đa 160 | ✓ | IDX (text) | Tên sản phẩm; thuộc text index tìm kiếm. |
| 3 | `slug` | String | Không giới hạn trong schema | ✓ | UQ | Slug sản phẩm, duy nhất. |
| 4 | `description` | String | Không giới hạn trong schema | Mặc định `""` | IDX (text) | Mô tả; thuộc text index tìm kiếm. |
| 5 | `category` | ObjectId | 12 byte | ✓ | FK → Categories, IDX | Tham chiếu `Categories._id`. |
| 6 | `images[]` | Array<String> | Mảng thay đổi | Mặc định `[]` |  | Danh sách ảnh sản phẩm. |
| 7 | `price` | Number | 8 byte | ✓ |  | Giá bán; giá trị tối thiểu 0. |
| 8 | `compareAtPrice` | Number | 8 byte | ✗ |  | Giá so sánh; nếu có thì tối thiểu 0. |
| 9 | `variants[]` | Array<Object> | Mảng thay đổi | Kiểm tra ít nhất 1 phần tử |  | Biến thể nhúng; không tạo collection riêng. Chi tiết ở dòng 16–25. |
| 10 | `status` | String | Enum | Mặc định `active` | IDX | `active` hoặc `hidden`. |
| 11 | `featured` | Boolean | 1 byte | Mặc định `false` |  | Sản phẩm nổi bật. |
| 12 | `tags[]` | Array<String> | Mảng thay đổi | Mặc định `[]` | IDX (text) | Từ khóa; thuộc text index tìm kiếm. |
| 13 | `salesCount` | Number | 8 byte | Mặc định `0` |  | Số lượng đã bán; tối thiểu 0. |
| 14 | `createdAt` | Date | 8 byte | Tự sinh |  | Mongoose timestamps. |
| 15 | `updatedAt` | Date | 8 byte | Tự sinh |  | Mongoose timestamps. |
| 16 | `variants[]._id` | ObjectId | 12 byte | Tự sinh | ID con | ID của biến thể nhúng. |
| 17 | `variants[].sku` | String | Không giới hạn trong schema | ✗ |  | Mã SKU; tùy chọn. |
| 18 | `variants[].size` | String | Không giới hạn trong schema | ✓ |  | Size; bắt buộc. |
| 19 | `variants[].color` | String | Không giới hạn trong schema | ✓ |  | Màu; bắt buộc. |
| 20 | `variants[].colorHex` | String | Không giới hạn trong schema | Mặc định `#222222` |  | Mã màu hiển thị. |
| 21 | `variants[].quantity` | Number | 8 byte | ✓ |  | Tồn kho; mặc định 0, tối thiểu 0. |
| 22 | `variants[].images[]` | Array<String> | Mảng thay đổi | Mặc định `[]` |  | Ảnh riêng của biến thể. |
| 23 | `variants[].isActive` | Boolean | 1 byte | Mặc định `true` |  | Trạng thái bán của biến thể. |
| 24 | `variants[].createdAt` | Date | 8 byte | Tự sinh |  | Timestamp của subdocument biến thể. |
| 25 | `variants[].updatedAt` | Date | 8 byte | Tự sinh |  | Timestamp của subdocument biến thể. |

## 5.2.4. Collection Orders

Lưu đơn hàng, bản chụp thông tin giao hàng/sản phẩm tại thời điểm đặt hàng và trạng thái thanh toán.

| No. | Name | Type | Length | Not null | Key | Ghi chú |
|---:|---|---|---|---|---|---|
| 1 | `_id` | ObjectId | 12 byte | Tự sinh | PK | Mã document đơn hàng. |
| 2 | `orderNumber` | String | Không giới hạn trong schema | ✓ | UQ, IDX | Mã đơn hàng; bắt buộc và duy nhất. |
| 3 | `user` | ObjectId | 12 byte | ✓ | FK → Users, IDX | Người đặt hàng; tham chiếu `Users._id`. |
| 4 | `items[]` | Array<Object> | Mảng thay đổi | ✓ | Nhúng | Danh sách dòng hàng; bắt buộc, chi tiết ở dòng 23–31. |
| 5 | `shipping` | Object | Thay đổi | ✗ | Nhúng | Snapshot địa chỉ nhận hàng; chi tiết ở dòng 32–37. |
| 6 | `paymentMethod` | String | Enum | Mặc định `cod` |  | `cod`, `bank_transfer`, `momo`, `zalopay`, `vnpay`. |
| 7 | `paymentStatus` | String | Enum | Mặc định `unpaid` |  | `unpaid`, `pending`, `paid`, `failed`, `refunded`, `expired`. |
| 8 | `paymentExpiresAt` | Date | 8 byte | ✗ |  | Thời hạn thanh toán online. |
| 9 | `providerTransactionId` | String | Không giới hạn trong schema | Mặc định `""` |  | Mã giao dịch do cổng thanh toán trả về. |
| 10 | `paymentUrl` | String | Không giới hạn trong schema | Mặc định `""` |  | URL thanh toán. |
| 11 | `subtotal` | Number | 8 byte | ✓ |  | Tổng tiền hàng trước giảm giá/phí ship. |
| 12 | `discount` | Number | 8 byte | Mặc định `0` |  | Số tiền giảm. |
| 13 | `shippingFee` | Number | 8 byte | Mặc định `0` |  | Phí giao hàng. |
| 14 | `total` | Number | 8 byte | ✓ |  | Tổng tiền cần thanh toán. |
| 15 | `promotionCode` | String | Không giới hạn trong schema | Mặc định `""` |  | Mã khuyến mãi được chụp dạng chuỗi; không phải FK tới Promotions. |
| 16 | `status` | String | Enum | Mặc định `pending` | IDX | `pending`, `confirmed`, `preparing`, `shipping`, `completed`, `cancelled`, `delivery_failed`. |
| 17 | `statusHistory[]` | Array<Object> | Mảng thay đổi | Mặc định `[]` | Nhúng | Lịch sử trạng thái; chi tiết ở dòng 38–40; subdocument không có `_id`. |
| 18 | `cancelledAt` | Date | 8 byte | ✗ |  | Thời điểm hủy đơn. |
| 19 | `gatewayTransactionId` | String | Không giới hạn trong schema | Mặc định `""` |  | Mã giao dịch cổng thanh toán. |
| 20 | `paidAt` | Date | 8 byte | ✗ |  | Thời điểm ghi nhận thanh toán. |
| 21 | `createdAt` | Date | 8 byte | Tự sinh |  | Mongoose timestamps. |
| 22 | `updatedAt` | Date | 8 byte | Tự sinh |  | Mongoose timestamps. |
| 23 | `items[]._id` | ObjectId | 12 byte | Tự sinh | ID con | ID của dòng hàng nhúng. |
| 24 | `items[].product` | ObjectId | 12 byte | ✓ | FK → Products | Tham chiếu sản phẩm gốc `Products._id`. |
| 25 | `items[].variantId` | ObjectId | 12 byte | ✓ | Ref logic | ID biến thể trong `Products.variants[]._id`; không khai báo Mongoose `ref`. |
| 26 | `items[].name` | String | Không giới hạn trong schema | ✓ |  | Tên sản phẩm được chụp tại thời điểm đặt. |
| 27 | `items[].image` | String | Không giới hạn trong schema | Mặc định `""` |  | Ảnh sản phẩm được chụp. |
| 28 | `items[].size` | String | Không giới hạn trong schema | ✓ |  | Size đã đặt. |
| 29 | `items[].color` | String | Không giới hạn trong schema | ✓ |  | Màu đã đặt. |
| 30 | `items[].quantity` | Number | 8 byte | ✓ |  | Số lượng; tối thiểu 1. |
| 31 | `items[].unitPrice` | Number | 8 byte | ✓ |  | Đơn giá tại thời điểm đặt; tối thiểu 0. |
| 32 | `shipping.recipient` | String | Không giới hạn trong schema | ✗ |  | Người nhận. |
| 33 | `shipping.phone` | String | Không giới hạn trong schema | ✗ |  | Số điện thoại nhận hàng. |
| 34 | `shipping.line1` | String | Không giới hạn trong schema | ✗ |  | Địa chỉ chi tiết. |
| 35 | `shipping.ward` | String | Không giới hạn trong schema | ✗ |  | Phường/xã. |
| 36 | `shipping.district` | String | Không giới hạn trong schema | ✗ |  | Quận/huyện. |
| 37 | `shipping.city` | String | Không giới hạn trong schema | ✗ |  | Tỉnh/thành phố. |
| 38 | `statusHistory[].status` | String | Enum | ✓ |  | Trạng thái ghi nhận. |
| 39 | `statusHistory[].at` | Date | 8 byte | ✓, mặc định hiện tại |  | Thời điểm ghi nhận. |
| 40 | `statusHistory[].note` | String | Không giới hạn trong schema | Mặc định `""` |  | Ghi chú thay đổi trạng thái. |

## 5.2.5. Collection Reviews

Lưu đánh giá của người mua cho sản phẩm; mỗi đánh giá tham chiếu người dùng, sản phẩm và đơn hàng.

| No. | Name | Type | Length | Not null | Key | Ghi chú |
|---:|---|---|---|---|---|---|
| 1 | `_id` | ObjectId | 12 byte | Tự sinh | PK | Mã đánh giá. |
| 2 | `product` | ObjectId | 12 byte | ✓ | FK → Products, IDX | Sản phẩm được đánh giá. |
| 3 | `user` | ObjectId | 12 byte | ✓ | FK → Users | Người viết đánh giá. |
| 4 | `order` | ObjectId | 12 byte | ✓ | FK → Orders | Đơn hàng liên quan đến đánh giá. |
| 5 | `rating` | Number | 8 byte | ✓ |  | Điểm 1–5. |
| 6 | `comment` | String | Tối đa 1200 | Mặc định `""` |  | Bình luận. |
| 7 | `adminReply` | String | Tối đa 1200 | Mặc định `""` |  | Phản hồi của quản trị viên. |
| 8 | `repliedAt` | Date | 8 byte | Mặc định `null` |  | Thời điểm admin phản hồi. |
| 9 | `status` | String | Enum | Mặc định `visible` |  | `visible` hoặc `hidden`. |
| 10 | `createdAt` | Date | 8 byte | Tự sinh |  | Mongoose timestamps. |
| 11 | `updatedAt` | Date | 8 byte | Tự sinh |  | Mongoose timestamps. |

## 5.2.6. Collection Favorites

Lưu quan hệ sản phẩm yêu thích của người dùng.

| No. | Name | Type | Length | Not null | Key | Ghi chú |
|---:|---|---|---|---|---|---|
| 1 | `_id` | ObjectId | 12 byte | Tự sinh | PK | Mã document yêu thích. |
| 2 | `user` | ObjectId | 12 byte | ✓ | FK → Users | Người dùng sở hữu mục yêu thích. |
| 3 | `product` | ObjectId | 12 byte | ✓ | FK → Products | Sản phẩm được yêu thích. |
| 4 | `createdAt` | Date | 8 byte | Tự sinh |  | Mongoose timestamps. |
| 5 | `updatedAt` | Date | 8 byte | Tự sinh |  | Mongoose timestamps. |

**Ràng buộc:** Có unique compound index `{ user: 1, product: 1 }`, tránh cùng người dùng lưu trùng một sản phẩm.

## 5.2.7. Collection Promotions

Lưu mã giảm giá và điều kiện áp dụng. Order chỉ lưu bản sao `promotionCode`, không tham chiếu ObjectId tới collection này.

| No. | Name | Type | Length | Not null | Key | Ghi chú |
|---:|---|---|---|---|---|---|
| 1 | `_id` | ObjectId | 12 byte | Tự sinh | PK | Mã khuyến mãi. |
| 2 | `code` | String | Không giới hạn trong schema | ✓ | UQ | Mã duy nhất, chuyển chữ hoa và trim. |
| 3 | `discountType` | String | Enum | ✓ |  | `percent` hoặc `fixed`. |
| 4 | `discountValue` | Number | 8 byte | ✓ |  | Giá trị giảm; tối thiểu 0. |
| 5 | `minimumOrder` | Number | 8 byte | Mặc định `0` |  | Giá trị đơn tối thiểu; tối thiểu 0. |
| 6 | `maximumDiscount` | Number | 8 byte | ✗ |  | Mức giảm tối đa; nếu có thì tối thiểu 0. |
| 7 | `startsAt` | Date | 8 byte | ✓ |  | Thời điểm bắt đầu. |
| 8 | `endsAt` | Date | 8 byte | ✓ |  | Thời điểm kết thúc. |
| 9 | `usageLimit` | Number | 8 byte | ✗ |  | Giới hạn lượt dùng; nếu có thì tối thiểu 1. |
| 10 | `usedCount` | Number | 8 byte | Mặc định `0` |  | Số lượt đã dùng; tối thiểu 0. |
| 11 | `active` | Boolean | 1 byte | Mặc định `true` |  | Trạng thái kích hoạt mã. |
| 12 | `createdAt` | Date | 8 byte | Tự sinh |  | Mongoose timestamps. |
| 13 | `updatedAt` | Date | 8 byte | Tự sinh |  | Mongoose timestamps. |

## 5.2.8. Collection Posts

Lưu bài viết và trạng thái xuất bản.

| No. | Name | Type | Length | Not null | Key | Ghi chú |
|---:|---|---|---|---|---|---|
| 1 | `_id` | ObjectId | 12 byte | Tự sinh | PK | Mã bài viết. |
| 2 | `title` | String | Không giới hạn trong schema | ✓ |  | Tiêu đề; trim. |
| 3 | `slug` | String | Không giới hạn trong schema | ✓ | UQ | Slug duy nhất. |
| 4 | `excerpt` | String | Không giới hạn trong schema | Mặc định `""` |  | Tóm tắt bài viết. |
| 5 | `content` | String | Không giới hạn trong schema | ✓ |  | Nội dung bài viết. |
| 6 | `image` | String | Không giới hạn trong schema | Mặc định `""` |  | Ảnh đại diện. |
| 7 | `status` | String | Enum | Mặc định `draft` | IDX | `draft` hoặc `published`. |
| 8 | `publishedAt` | Date | 8 byte | ✗ |  | Thời điểm xuất bản. |
| 9 | `createdAt` | Date | 8 byte | Tự sinh |  | Mongoose timestamps. |
| 10 | `updatedAt` | Date | 8 byte | Tự sinh |  | Mongoose timestamps. |

## 5.2.9. Collection ProductActivities

Lưu nhật ký thay đổi sản phẩm và người thực hiện; `changes[]` được nhúng để ghi lại giá trị trước/sau.

| No. | Name | Type | Length | Not null | Key | Ghi chú |
|---:|---|---|---|---|---|---|
| 1 | `_id` | ObjectId | 12 byte | Tự sinh | PK | Mã bản ghi hoạt động. |
| 2 | `product` | ObjectId | 12 byte | ✓ | FK → Products, IDX | Sản phẩm được thay đổi; có compound index với `createdAt`. |
| 3 | `actor` | ObjectId | 12 byte | ✓ | FK → Users | Người thực hiện thao tác. |
| 4 | `action` | String | Enum | ✓ |  | `created`, `updated`, `price_changed`, `inventory_changed`, `visibility_changed`. |
| 5 | `changes[]` | Array<Object> | Mảng thay đổi | Mặc định `[]` | Nhúng | Chi tiết thay đổi; subdocument không có `_id`. |
| 6 | `reason` | String | Tối đa 500 | Mặc định `""` |  | Lý do thay đổi. |
| 7 | `createdAt` | Date | 8 byte | Tự sinh |  | Mongoose timestamps. |
| 8 | `updatedAt` | Date | 8 byte | Tự sinh |  | Mongoose timestamps. |
| 9 | `changes[].field` | String | Không giới hạn trong schema | ✓ |  | Tên trường được thay đổi. |
| 10 | `changes[].variantId` | ObjectId | 12 byte | ✗ |  | Biến thể liên quan, nếu có. |
| 11 | `changes[].sku` | String | Không giới hạn trong schema | Mặc định `""` |  | SKU liên quan. |
| 12 | `changes[].before` | Mixed | Thay đổi | ✗ |  | Giá trị trước khi sửa; có thể là nhiều kiểu BSON. |
| 13 | `changes[].after` | Mixed | Thay đổi | ✗ |  | Giá trị sau khi sửa; có thể là nhiều kiểu BSON. |

## Quan hệ và ghi chú thiết kế

- `Categories 1 — N Products`: `Products.category` tham chiếu `Categories._id`.
- `Users 1 — N Orders`: `Orders.user` tham chiếu `Users._id`.
- `Products 1 — N OrderItem`: `Orders.items[].product` tham chiếu `Products._id`; `variantId` trỏ tới `_id` của biến thể nhúng trong Product.
- `Users`, `Products`, `Orders` lần lượt được tham chiếu bởi `Reviews.user`, `Reviews.product`, `Reviews.order`.
- `Users` và `Products` được tham chiếu bởi `Favorites.user` và `Favorites.product`.
- `Products` và `Users` được tham chiếu bởi `ProductActivities.product` và `ProductActivities.actor`.
- `Users.addresses`, `Products.variants`, `Orders.items`, `Orders.shipping`, `Orders.statusHistory`, `ProductActivities.changes` là dữ liệu nhúng, không phải collection riêng.
- Không có Mongoose Cart model trong API hiện tại; giỏ hàng mobile được lưu bằng AsyncStorage. Collection `carts` cũ nếu còn trong database không thuộc schema đang dùng.
