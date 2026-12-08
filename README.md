# NGUYÊN TỬ 3D — Bảng Tuần Hoàn Hóa Học & Phòng Thí Nghiệm Ba Chiều

Website Bảng tuần hoàn hóa học tương tác đầy đủ 118 nguyên tố chuẩn IUPAC, tích hợp trực tiếp mô hình nguyên tử 3D bằng **Three.js** với hạt nhân chuẩn xác số lượng Proton/Neutron, hoạt ảnh phân tách & lắp ráp cấu trúc, phóng to hạt nhân soi Quark/Gluon, đám mây Orbital lượng tử, không gian bảng tuần hoàn 3D, phân tử 3D, bảng tính tan và so sánh nguyên tử.

## Tính năng nổi bật

- **Bảng tuần hoàn đầy đủ 118 nguyên tố (2D & Không gian 3D Three.js)**:
  - Chế độ **Bảng chuẩn 2D** tích hợp khung **Mô hình nguyên tử 3D trực tiếp** ngay trung tâm bảng.
  - Chế độ **Không gian 3D (Three.js)** chuyển đổi mượt mà 4 đội hình: *Bảng phẳng 3D*, *Xoắn ốc chu kỳ (Helix)*, *Quả cầu nguyên tố (Sphere)*, *Mạng tinh thể 3D (Lattice)*.
  - Bộ lọc theo 10 phân loại hóa học, tìm kiếm nhanh (phím `/`), **Thanh trượt mô phỏng nhiệt độ (0 K – 6000 K)** cập nhật thể Rắn/Lỏng/Khí theo thời gian thực và **Bản đồ nhiệt tính chất tuần hoàn** (độ âm điện, bán kính, năng lượng ion hóa, nhiệt độ nóng chảy).
- **Phòng khám phá Nguyên tử 3D chuẩn xác từng hạt**:
  - Hạt nhân 3D xếp cầu chuẩn xác số **Proton ($p^+$)** và **Neutron ($n^0$)** của đồng vị phổ biến (tối ưu bằng `InstancedMesh` đạt 60 FPS kể cả với nguyên tố 118 — 294 nucleon).
  - Lớp vỏ Electron K, L, M, N, O, P, Q với phân biệt electron hóa trị, chọn cô lập từng lớp.
  - **Mô hình Bohr 3D** & **Orbital lượng tử ($s, p, d, f$)** tính bằng hàm sóng cầu (Spherical Harmonics).
  - **Hoạt ảnh Phân tách cấu trúc (Exploded View)** 0%–100%, **Lắp ráp xuất hiện**, **Phóng to hạt nhân 1 chạm** và chế độ **Soi cấu trúc Quark (u-u-d / u-d-d) & lực Gluon**.
  - Hồ sơ khoa học đầy đủ: Chu kỳ, Nhóm (1–18 và IA–VIIIA), cấu hình electron, **ô lượng tử spin theo quy tắc Hund**, **quang phổ phát xạ (380–750 nm)**, tính chất vật lý và ứng dụng tiếng Việt.
- **Phòng thí nghiệm Phân tử & Tinh thể 3D**: H₂O, CH₄, CO₂, NH₃, H₂SO₄, C₆H₆, C₂H₅OH, mạng tinh thể NaCl và Kim cương với chế độ Bóng & Thanh, Van der Waals và Phân tách nguyên tử.
- **Ghép nguyên tố và tra cứu theo công thức**: Chọn loại nguyên tố hoặc số nguyên tử. Chế độ theo số nguyên tử cũng nhận bội số của một phân tử hoặc đơn vị công thức. Thư viện học tập đi kèm mô hình Three.js và phương trình minh họa. Kết quả mở rộng lấy từ chỉ mục ChEBI cục bộ, với cấu dạng tính bằng OpenChemLib khi có dữ liệu cấu trúc phù hợp.
- **Âm thanh nguyên tố**: Tệp MP3 phát khi mở hồ sơ và có công tắc bật/tắt trên thanh công cụ. Tên nguyên tố đọc tiếng Anh, phần giới thiệu đọc tiếng Việt.
- **Bảng tính tan & Dãy hoạt động hóa học của kim loại**: Tra cứu ma trận Cation/Anion kèm màu sắc kết tủa đặc trưng và phương trình ion rút gọn.
- **So sánh 2 nguyên tử 3D cạnh nhau**: Đối chiếu trực tiếp mô hình 3D và biểu đồ thông số hóa lý giữa hai nguyên tố bất kỳ.

## Chạy dự án cục bộ

```bash
npm install
npm run dev
```

Build bản production:

```bash
npm run build
npm run preview
```

## Dữ liệu tra cứu

Chỉ mục `public/chemistry/chebi-index.json.gz` dùng dữ liệu [ChEBI của EMBL-EBI](https://www.ebi.ac.uk/chebi/downloads), bản tệp tab ngày 4 tháng 12 năm 2026. Chỉ mục chọn hồ sơ ba sao, điện tích tổng bằng 0, có dữ liệu cấu trúc và công thức có thể đối chiếu với các nguyên tố trên bảng. Dữ liệu được trích xuất và sắp xếp lại theo thành phần dưới giấy phép CC BY 4.0 trong `public/chemistry/LICENSE.txt`.
