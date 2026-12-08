# Sofi POS - Quản lý bán hàng cửa hàng nhỏ

Ứng dụng POS hiện đại, tối ưu cho màn hình cảm ứng và máy tính bảng giúp cửa hàng nhỏ tính tiền nhanh, quản lý sản phẩm, tồn kho và lịch sử giao dịch dễ dàng.

## Tính năng chính
- **Màn hình POS nhanh chóng**: Thêm sản phẩm vào giỏ hàng, điều chỉnh số lượng và tính tiền chính xác.
- **Quản lý sản phẩm & Tồn kho**: Tự động trừ tồn kho khi thanh toán thành công.
- **Lịch sử giao dịch**: Xem lại các đơn hàng đã thanh toán.
- **Đa ngôn ngữ**: Hỗ trợ tiếng Việt và tiếng Anh.

## Cài đặt và chạy ứng dụng

### Yêu cầu hệ thống
- Node.js phiên bản 20 trở lên
- npm phiên bản 9 trở lên

### Cài đặt
1. Clone repository này về máy tính của bạn:
   
   git clone https://github.com/OWNER/sofi-pos.git
   cd sofi-pos
   

2. Cài đặt các phụ thuộc:
   
   npm install
   

### Chạy ứng dụng
Để khởi động ứng dụng, chạy lệnh sau:

npm start


Ứng dụng sẽ chạy trên cổng 8080. Truy cập http://localhost:8080 trong trình duyệt của bạn.


## Kiểm tra trạng thái
Truy cập endpoint `/health` để kiểm tra trạng thái hoạt động của máy chủ.