# Filter Component Documentation

## Tổng quan

Bộ component Filter được thiết kế để tái sử dụng trong các màn báo cáo, cung cấp giao diện lọc dữ liệu thống nhất và linh hoạt.

## Các Component chính

### 1. FilterIcon

- **Mục đích**: Icon để toggle filter form
- **Props**:
  - `onClick`: Function được gọi khi click vào icon
  - `className`: CSS class tùy chỉnh

### 2. FilterForm

- **Mục đích**: Form chứa các trường lọc
- **Props**:
  - `config`: Cấu hình filter (FilterConfig)
  - `isOpen`: Trạng thái hiển thị form
  - `onToggle`: Function toggle form
  - `className`: CSS class tùy chỉnh

### 3. FilterWrapper

- **Mục đích**: Component kết hợp FilterIcon và FilterForm
- **Props**:
  - `config`: Cấu hình filter (FilterConfig)
  - `className`: CSS class tùy chỉnh

## Các loại Field hỗ trợ

### 1. Date Field

```typescript
{
  id: 'startDate',
  label: 'Ngày bắt đầu',
  type: 'date',
  required: true,
  value: '2025-08-08'
}
```

### 2. Month Field

```typescript
{
  id: 'month',
  label: 'Tháng',
  type: 'month',
  required: true,
  value: '2025-08'
}
```

### 3. Select Field

```typescript
{
  id: 'furnaceName',
  label: 'Tên lò',
  type: 'select',
  placeholder: 'Nhập thông tin',
  options: [
    { value: 'furnace1', label: 'Lò 1' },
    { value: 'furnace2', label: 'Lò 2' }
  ]
}
```

### 4. Text Field

```typescript
{
  id: 'customField',
  label: 'Trường tùy chỉnh',
  type: 'text',
  placeholder: 'Nhập thông tin'
}
```

## Cách sử dụng

### 1. Sử dụng với preset config

```tsx
import FilterWrapper from "../../components/common/FilterWrapper";
import { report1FilterConfig } from "../../configs/filterConfigs";

const MyReportScreen = () => {
  return (
    <div>
      <div className="flex items-center gap-4 mb-6">
        <h1>Báo cáo của tôi</h1>
        <FilterWrapper config={report1FilterConfig} />
      </div>
    </div>
  );
};
```

### 2. Tạo config tùy chỉnh

```tsx
import FilterWrapper from "../../components/common/FilterWrapper";

const customFilterConfig = {
  title: "Bộ lọc",
  fields: [
    {
      id: "startDate",
      label: "Ngày bắt đầu",
      type: "date",
      required: true,
    },
    {
      id: "endDate",
      label: "Ngày kết thúc",
      type: "date",
      required: true,
    },
  ],
  onFilter: (values) => {
    console.log("Filter values:", values);
    // Xử lý logic lọc dữ liệu
  },
  onExport: (values) => {
    console.log("Export values:", values);
    // Xử lý logic xuất excel
  },
  showExport: true,
};

const MyCustomScreen = () => {
  return (
    <div>
      <FilterWrapper config={customFilterConfig} />
    </div>
  );
};
```

## Các preset config có sẵn

- `operationParametersFilterConfig`: Báo cáo thông số hoạt động (ngày bắt đầu, ngày kết thúc, tên lò)
- `report2FilterConfig`: Báo cáo trạng thái hoạt động theo ngày
- `report3FilterConfig`: Báo cáo trạng thái hoạt động theo tháng
- `report4FilterConfig`: Báo cáo hiệu suất tổng thể
- `report5FilterConfig`: Nhật ký báo cáo
- `report6FilterConfig`: Nhật ký hoạt động hệ thống
- `report7FilterConfig`: Báo cáo sản lượng theo tháng
- `report8FilterConfig`: Báo cáo sản lượng công nhân theo tháng
- `report9FilterConfig`: Báo cáo số lượng máy hoạt động
- `report10FilterConfig`: Báo cáo số máy dừng - chạy

## Tùy chỉnh

### Thêm field mới

Để thêm field mới, chỉ cần thêm vào mảng `fields` trong config:

```typescript
{
  id: 'newField',
  label: 'Trường mới',
  type: 'text',
  placeholder: 'Nhập thông tin'
}
```

### Xử lý sự kiện

- `onFilter`: Được gọi khi nhấn nút "Lọc"
- `onExport`: Được gọi khi nhấn nút "Xuất excel"

### Styling

Component sử dụng Material-UI (MUI) với theme system. Bạn có thể override styles thông qua:

- `className` prop cho custom CSS classes
- `sx` prop cho MUI styling system
- Theme customization thông qua MUI theme provider

### MUI Components được sử dụng

- **FilterIcon**: `IconButton`, `Tooltip`, `FilterList` icon
- **FilterForm**: `Paper`, `Typography`, `TextField`, `Select`, `FormControl`, `InputLabel`, `Button`, `Box`, `FormHelperText`
- **DatePicker**: `DatePicker` từ `@mui/x-date-pickers`
- **FilterWrapper**: `Box`, `ClickAwayListener`
