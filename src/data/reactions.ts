import { ELEMENTS_BY_NUMBER, type ChemicalElement } from './elements';

export interface ReactionProduct {
  formula: string;
  nameVi: string;
  nameEn: string;
  equation: string;
  condition: string;
  reactionType: string;
  bondType: string;
  phenomenonVi: string;
  applicationVi: string;
  moleculeId?: string; // links directly to 3D Molecule Lab when available
}

export interface CombineResult {
  success: boolean;
  products: ReactionProduct[];
  reasonVi: string;
  suggestions?: { label: string; numbers: number[] }[];
}

// Helper key: sorted unique atomic numbers joined by '-'
function makeKey(nums: number[]): string {
  return [...new Set(nums)].sort((a, b) => a - b).join('-');
}

const SUB = ['₀', '₁', '₂', '₃', '₄', '₅', '₆', '₇', '₈', '₉'];
const toSub = (n: number) =>
  n <= 1 ? '' : String(n).split('').map((d) => SUB[Number(d)]).join('');
const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

// Curated database of iconic 2, 3, and 4-element school & inorganic/organic chemical syntheses
const CURATED_REACTIONS: Record<string, ReactionProduct[]> = {
  // ======================= 2 NGUYÊN TỐ =======================
  '1-8': [
    {
      formula: 'H₂O',
      nameVi: 'Nước',
      nameEn: 'Water',
      equation: '2H₂ + O₂ → 2H₂O',
      condition: 'Nhiệt độ cao hoặc tia lửa điện (t°)',
      reactionType: 'Phản ứng hóa hợp · Oxi hóa – khử tỏa nhiệt mạnh',
      bondType: 'Cộng hóa trị có cực',
      phenomenonVi: 'Khí Hiđro cháy trong khí Oxi với ngọn lửa màu xanh nhạt, tỏa nhiều nhiệt và tạo thành hơi nước ngưng tụ.',
      applicationVi: 'Dung môi thiết yếu của sự sống, sản xuất năng lượng sạch từ pin nhiên liệu Hiđro.',
      moleculeId: 'h2o',
    },
    {
      formula: 'H₂O₂',
      nameVi: 'Hiđro peoxit (Nước oxy già)',
      nameEn: 'Hydrogen Peroxide',
      equation: 'H₂ + O₂ → H₂O₂',
      condition: 'Xúc tác Paladi (Pd) trong dung môi chuyên dụng',
      reactionType: 'Phản ứng hóa hợp xúc tác',
      bondType: 'Cộng hóa trị có cực (chứa cầu nối peoxit –O–O–)',
      phenomenonVi: 'Tạo chất lỏng không màu, có tính oxi hóa mạnh và dễ phân hủy giải phóng khí Oxi.',
      applicationVi: 'Sát trùng vết thương y tế, tẩy trắng giấy, sợi và xử lý nước thải.',
    },
  ],
  '11-17': [
    {
      formula: 'NaCl',
      nameVi: 'Natri clorua (Muối ăn)',
      nameEn: 'Sodium Chloride',
      equation: '2Na + Cl₂ → 2NaCl',
      condition: 'Đun nóng nhẹ (t°)',
      reactionType: 'Phản ứng hóa hợp · Oxi hóa – khử',
      bondType: 'Liên kết ion (Na⁺Cl⁻)',
      phenomenonVi: 'Natri nóng chảy cháy sáng chói với ngọn lửa màu vàng rực trong bình khí Clo màu vàng lục, tạo khói trắng tinh thể NaCl.',
      applicationVi: 'Gia vị thiết yếu, bảo quản thực phẩm, điện phân sản xuất xút NaOH và khí Clo.',
      moleculeId: 'nacl',
    },
  ],
  '1-17': [
    {
      formula: 'HCl',
      nameVi: 'Hiđro clorua / Axit clohiđric',
      nameEn: 'Hydrogen Chloride',
      equation: 'H₂ + Cl₂ → 2HCl',
      condition: 'Ánh sáng mặt trời trực tiếp (hν) hoặc đốt cháy',
      reactionType: 'Phản ứng hóa hợp (gây nổ nếu trộn tỉ lệ 1:1 ngoài ánh sáng)',
      bondType: 'Cộng hóa trị có cực',
      phenomenonVi: 'Màu vàng lục của khí Clo biến mất nhanh chóng, tạo khí không màu HCl tan rất mạnh trong nước thành dung dịch axit mạnh.',
      applicationVi: 'Tẩy gỉ thép, sản xuất nhựa PVC, điều chế muối clorua và cân bằng độ pH công nghiệp.',
    },
  ],
  '6-8': [
    {
      formula: 'CO₂',
      nameVi: 'Cacbon đioxit (Khí cacbonic)',
      nameEn: 'Carbon Dioxide',
      equation: 'C + O₂ → CO₂',
      condition: 'Đốt nóng (t°, Oxi dư)',
      reactionType: 'Phản ứng cháy hoàn toàn · Hóa hợp',
      bondType: 'Cộng hóa trị đôi đối xứng (O=C=O)',
      phenomenonVi: 'Than nóng đỏ cháy rực trong Oxi, không tạo khói, sản phẩm khí không màu làm đục nước vôi trong.',
      applicationVi: 'Quang hợp ở thực vật, sản xuất nước giải khát có gas, bình chữa cháy và đá khô làm lạnh.',
      moleculeId: 'co2',
    },
    {
      formula: 'CO',
      nameVi: 'Cacbon monoxit',
      nameEn: 'Carbon Monoxide',
      equation: '2C + O₂ → 2CO',
      condition: 'Nhiệt độ cao, thiếu Oxi',
      reactionType: 'Phản ứng cháy không hoàn toàn',
      bondType: 'Cộng hóa trị ba (có liên kết cho–nhận)',
      phenomenonVi: 'Sinh khí không màu, không mùi, rất độc nhưng có tính khử mạnh ở nhiệt độ cao.',
      applicationVi: 'Chất khử quan trọng trong lò cao luyện gang từ quặng oxit sắt.',
    },
  ],
  '1-6': [
    {
      formula: 'CH₄',
      nameVi: 'Metan',
      nameEn: 'Methane',
      equation: 'C + 2H₂ → CH₄',
      condition: '500 °C, xúc tác Niken (Ni)',
      reactionType: 'Phản ứng hóa hợp tổng hợp hiđrocacbon',
      bondType: 'Cộng hóa trị không cực (tứ diện đều 109,5°)',
      phenomenonVi: 'Tạo khí không màu, không mùi, nhẹ hơn không khí và cháy tỏa nhiệt lượng lớn.',
      applicationVi: 'Thành phần chính của khí thiên nhiên và khí sinh học Biogas, nguyên liệu tổng hợp hữu cơ.',
      moleculeId: 'ch4',
    },
  ],
  '1-7': [
    {
      formula: 'NH₃',
      nameVi: 'Amoniac',
      nameEn: 'Ammonia',
      equation: 'N₂ + 3H₂ ⇌ 2NH₃',
      condition: '450 °C, 200 atm, xúc tác bột Sắt (quy trình Haber–Bosch)',
      reactionType: 'Phản ứng thuận nghịch tỏa nhiệt',
      bondType: 'Cộng hóa trị có cực (chóp tam giác 107°)',
      phenomenonVi: 'Tạo khí không màu có mùi khai đặc trưng, tan rất tốt trong nước tạo dung dịch bazơ yếu làm xanh quỳ tím ẩm.',
      applicationVi: 'Sản xuất phân đạm urê, axit nitric và môi chất làm lạnh công nghiệp.',
      moleculeId: 'nh3',
    },
  ],
  '8-26': [
    {
      formula: 'Fe₃O₄',
      nameVi: 'Sắt từ oxit',
      nameEn: 'Iron(II,III) Oxide',
      equation: '3Fe + 2O₂ → Fe₃O₄',
      condition: 'Đốt nóng đỏ (t°)',
      reactionType: 'Phản ứng hóa hợp · Oxi hóa – khử',
      bondType: 'Liên kết ion (hỗn hợp FeO·Fe₂O₃)',
      phenomenonVi: 'Dây sắt cháy sáng chói trong bình Oxi, bắn ra nhiều tia lửa sáng rực và tạo hạt rắn màu nâu đen có từ tính.',
      applicationVi: 'Thành phần quặng manhetit giàu sắt nhất trong luyện kim và chế tạo hạt nano từ tính.',
    },
    {
      formula: 'Fe₂O₃',
      nameVi: 'Sắt (III) oxit',
      nameEn: 'Iron(III) Oxide',
      equation: '4Fe + 3O₂ → 2Fe₂O₃',
      condition: 'Oxi hóa chậm trong không khí ẩm / nhiệt độ cao dư Oxi',
      reactionType: 'Phản ứng oxi hóa – khử',
      bondType: 'Liên kết ion',
      phenomenonVi: 'Tạo chất rắn màu đỏ nâu đặc trưng (thành phần chính của gỉ sắt và quặng hematit).',
      applicationVi: 'Nguyên liệu chính luyện gang thép, bột màu đỏ oxit sắt và vật liệu đánh bóng quang học.',
    },
  ],
  '17-26': [
    {
      formula: 'FeCl₃',
      nameVi: 'Sắt (III) clorua',
      nameEn: 'Iron(III) Chloride',
      equation: '2Fe + 3Cl₂ → 2FeCl₃',
      condition: 'Đun nóng (t°)',
      reactionType: 'Phản ứng oxi hóa mạnh đưa Sắt lên hóa trị III',
      bondType: 'Ion – cộng hóa trị phân cực',
      phenomenonVi: 'Dây sắt nóng đỏ cháy bùng trong khí Clo tạo khói màu nâu đỏ đặc trưng của muối FeCl₃.',
      applicationVi: 'Ăn mòn bảng mạch đồng điện tử PCB và chất keo tụ xử lý nước thải.',
    },
  ],
  '16-26': [
    {
      formula: 'FeS',
      nameVi: 'Sắt (II) sunfua',
      nameEn: 'Iron(II) Sulfide',
      equation: 'Fe + S → FeS',
      condition: 'Đun nóng (t°)',
      reactionType: 'Phản ứng hóa hợp tỏa nhiệt',
      bondType: 'Liên kết ion',
      phenomenonVi: 'Hỗn hợp bột Sắt và Lưu huỳnh nóng đỏ rực lên, tạo chất rắn màu đen xám không bị nam châm hút.',
      applicationVi: 'Dùng trong phòng thí nghiệm để điều chế khí H₂S khi tác dụng với axit HCl.',
    },
  ],
  '8-29': [
    {
      formula: 'CuO',
      nameVi: 'Đồng (II) oxit',
      nameEn: 'Copper(II) Oxide',
      equation: '2Cu + O₂ → 2CuO',
      condition: 'Đun nóng ở nhiệt độ cao (t°)',
      reactionType: 'Phản ứng hóa hợp · Oxi hóa – khử',
      bondType: 'Liên kết ion',
      phenomenonVi: 'Kim loại Đồng màu đỏ chuyển dần sang lớp bột màu đen đặc trưng của CuO.',
      applicationVi: 'Tạo màu xanh lam/lục trong men gốm sứ, chất xúc tác và vật liệu siêu dẫn.',
    },
  ],
  '17-29': [
    {
      formula: 'CuCl₂',
      nameVi: 'Đồng (II) clorua',
      nameEn: 'Copper(II) Chloride',
      equation: 'Cu + Cl₂ → CuCl₂',
      condition: 'Đun nóng (t°)',
      reactionType: 'Phản ứng hóa hợp',
      bondType: 'Liên kết ion',
      phenomenonVi: 'Lá đồng nóng đỏ cháy trong khí Clo tạo khói nâu vàng; khi hòa tan vào nước tạo dung dịch màu xanh lam rất đẹp.',
      applicationVi: 'Tạo lửa xanh lục trong pháo hoa, xúc tác hữu cơ và nhuộm vải.',
    },
  ],
  '8-13': [
    {
      formula: 'Al₂O₃',
      nameVi: 'Nhôm oxit',
      nameEn: 'Aluminium Oxide',
      equation: '4Al + 3O₂ → 2Al₂O₃',
      condition: 'Đốt nóng (hoặc tự tạo màng mỏng bảo vệ ở nhiệt độ thường)',
      reactionType: 'Phản ứng oxi hóa tỏa nhiệt rất lớn',
      bondType: 'Liên kết ion bền vững',
      phenomenonVi: 'Bột nhôm cháy sáng rực rỡ, tạo chất rắn màu trắng cực cứng (nóng chảy ở 2072 °C).',
      applicationVi: 'Chế tạo đá mài, gốm chịu lửa, nguyên liệu sản xuất nhôm và tinh thể hồng ngọc/saphia nhân tạo.',
    },
  ],
  '8-12': [
    {
      formula: 'MgO',
      nameVi: 'Magie oxit',
      nameEn: 'Magnesium Oxide',
      equation: '2Mg + O₂ → 2MgO',
      condition: 'Đốt cháy (t°)',
      reactionType: 'Phản ứng cháy tỏa sáng mạnh',
      bondType: 'Liên kết ion',
      phenomenonVi: 'Dải Magie cháy phát ra ánh sáng trắng chói lòa, để lại lớp bột trắng mịn MgO.',
      applicationVi: 'Gạch chịu lửa lót lò luyện kim, phấn thể thao chống trơn và thuốc giảm axit dạ dày.',
    },
  ],
  '8-20': [
    {
      formula: 'CaO',
      nameVi: 'Canxi oxit (Vôi sống)',
      nameEn: 'Calcium Oxide',
      equation: '2Ca + O₂ → 2CaO',
      condition: 'Đốt nóng (t°)',
      reactionType: 'Phản ứng hóa hợp',
      bondType: 'Liên kết ion',
      phenomenonVi: 'Canxi cháy với ngọn lửa đỏ cam tạo chất rắn trắng CaO, phản ứng tỏa nhiệt mạnh khi gặp nước.',
      applicationVi: 'Sản xuất xi măng, vữa xây dựng, khử chua đất nông nghiệp và xử lý khí thải.',
    },
  ],
  '8-16': [
    {
      formula: 'SO₂',
      nameVi: 'Lưu huỳnh đioxit (Khí sunfurơ)',
      nameEn: 'Sulfur Dioxide',
      equation: 'S + O₂ → SO₂',
      condition: 'Đốt cháy (t°)',
      reactionType: 'Phản ứng hóa hợp',
      bondType: 'Cộng hóa trị có cực',
      phenomenonVi: 'Lưu huỳnh nóng chảy cháy trong Oxi với ngọn lửa xanh tím rực rỡ, sinh khí không màu có mùi hắc đặc trưng.',
      applicationVi: 'Chất trung gian quan trọng nhất để sản xuất axit sunfuric H₂SO₄ và tẩy trắng bột giấy.',
    },
  ],
  '8-15': [
    {
      formula: 'P₂O₅',
      nameVi: 'Điphotpho pentaoxit',
      nameEn: 'Phosphorus Pentoxide',
      equation: '4P + 5O₂ → 2P₂O₅',
      condition: 'Đốt cháy (Oxi dư)',
      reactionType: 'Phản ứng hóa hợp tỏa nhiệt mạnh',
      bondType: 'Cộng hóa trị phân cực',
      phenomenonVi: 'Photpho cháy bùng tạo đám khói trắng dày đặc gồm các hạt rắn P₂O₅ cực kỳ háo nước.',
      applicationVi: 'Chất hút ẩm siêu mạnh trong phòng thí nghiệm và nguyên liệu sản xuất axit photphoric H₃PO₄.',
    },
  ],
  '8-14': [
    {
      formula: 'SiO₂',
      nameVi: 'Silic đioxit (Thạch anh)',
      nameEn: 'Silicon Dioxide',
      equation: 'Si + O₂ → SiO₂',
      condition: 'Nhiệt độ cao (t°)',
      reactionType: 'Phản ứng hóa hợp',
      bondType: 'Mạng tinh thể cộng hóa trị nguyên tử siêu bền',
      phenomenonVi: 'Tạo chất rắn tinh thể trắng cứng, không tan trong nước và các axit thông thường (chỉ tan trong HF).',
      applicationVi: 'Sản xuất thủy tinh, cáp quang viễn thông, gốm sứ, bê tông và công nghiệp bán dẫn.',
    },
  ],
  '1-16': [
    {
      formula: 'H₂S',
      nameVi: 'Hiđro sunfua',
      nameEn: 'Hydrogen Sulfide',
      equation: 'H₂ + S → H₂S',
      condition: 'Đun nóng (350 °C)',
      reactionType: 'Phản ứng hóa hợp',
      bondType: 'Cộng hóa trị có cực',
      phenomenonVi: 'Sinh khí không màu có mùi trứng thối đặc trưng, ít tan trong nước tạo dung dịch axit yếu.',
      applicationVi: 'Thuốc thử phân tích kết tủa sunfua kim loại nặng trong phòng thí nghiệm.',
    },
  ],
  '7-8': [
    {
      formula: 'NO',
      nameVi: 'Nitơ monoxit',
      nameEn: 'Nitric Oxide',
      equation: 'N₂ + O₂ ⇌ 2NO',
      condition: '3000 °C hoặc tia lửa điện (sấm sét)',
      reactionType: 'Phản ứng thu nhiệt đặc biệt',
      bondType: 'Cộng hóa trị',
      phenomenonVi: 'Sinh khí không màu NO, ngay lập tức hóa nâu đỏ trong không khí khi tiếp tục kết hợp với O₂ tạo NO₂.',
      applicationVi: 'Khởi đầu chu trình cố định đạm tự nhiên khi có sấm sét và sản xuất axit nitric.',
    },
  ],
  '17-79': [
    {
      formula: 'AuCl₃',
      nameVi: 'Vàng (III) clorua',
      nameEn: 'Gold(III) Chloride',
      equation: '2Au + 3Cl₂ → 2AuCl₃',
      condition: 'Đun nóng khoảng 180 °C',
      reactionType: 'Phản ứng oxi hóa kim loại quý bằng Halogen mạnh',
      bondType: 'Cộng hóa trị phân cực',
      phenomenonVi: 'Tạo tinh thể màu đỏ sẫm dễ tan trong nước thành dung dịch màu vàng tươi.',
      applicationVi: 'Điều chế hạt nano vàng trong y sinh và xúc tác hóa học tinh khiết.',
    },
  ],

  // ======================= 3 NGUYÊN TỐ =======================
  '1-8-16': [
    {
      formula: 'H₂SO₄',
      nameVi: 'Axit sunfuric',
      nameEn: 'Sulfuric Acid',
      equation: '2S + 3O₂ + 2H₂O → 2H₂SO₄  (qua S → SO₂ → SO₃ → H₂SO₄)',
      condition: '450 °C, xúc tác V₂O₅ (phương pháp tiếp xúc)',
      reactionType: 'Chuỗi tổng hợp axit vô cơ mạnh',
      bondType: 'Cộng hóa trị có cực',
      phenomenonVi: 'Tạo chất lỏng sánh như dầu, không màu, không bay hơi và cực kỳ háo nước.',
      applicationVi: 'Hóa chất cốt lõi sản xuất phân bón, ắc quy chì, chất tẩy rửa và luyện kim.',
      moleculeId: 'h2so4',
    },
  ],
  '1-7-8': [
    {
      formula: 'HNO₃',
      nameVi: 'Axit nitric',
      nameEn: 'Nitric Acid',
      equation: '4NH₃ + 5O₂ → 4NO + 6H₂O ;  4NO + 3O₂ + 2H₂O → 4HNO₃',
      condition: '850 °C, xúc tác Pt–Rh (quy trình Ostwald)',
      reactionType: 'Chuỗi oxi hóa xúc tác tổng hợp axit',
      bondType: 'Cộng hóa trị có cực',
      phenomenonVi: 'Chất lỏng không màu, bốc khói mạnh trong không khí ẩm, có tính axit mạnh và tính oxi hóa rất mạnh.',
      applicationVi: 'Sản xuất phân đạm nitrat, thuốc nhuộm, dược phẩm và tinh chế kim loại.',
    },
  ],
  '1-6-8': [
    {
      formula: 'C₂H₅OH',
      nameVi: 'Etanol (Ancol etylic)',
      nameEn: 'Ethanol',
      equation: '2C + 3H₂ + ½O₂ → C₂H₅OH  (tổng hợp công nghiệp từ C₂H₄ + H₂O)',
      condition: '300 °C, xúc tác axit H₃PO₄ hoặc lên men sinh học',
      reactionType: 'Tổng hợp hợp chất hữu cơ chứa nhóm –OH',
      bondType: 'Cộng hóa trị có cực',
      phenomenonVi: 'Chất lỏng không màu, mùi thơm đặc trưng, nhẹ hơn nước, tan vô hạn trong nước và cháy với ngọn lửa xanh.',
      applicationVi: 'Nhiên liệu sinh học xăng E5/E10, cồn sát khuẩn y tế và dung môi công nghiệp.',
      moleculeId: 'c2h5oh',
    },
    {
      formula: 'H₂CO₃',
      nameVi: 'Axit cacbonic',
      nameEn: 'Carbonic Acid',
      equation: 'CO₂ + H₂O ⇌ H₂CO₃',
      condition: 'Hòa tan khí CO₂ vào nước dưới áp suất',
      reactionType: 'Phản ứng thuận nghịch tạo axit yếu',
      bondType: 'Cộng hóa trị có cực',
      phenomenonVi: 'Tạo dung dịch có vị chua nhẹ, dễ phân hủy ngược lại thành bọt khí CO₂ và nước.',
      applicationVi: 'Tạo bọt gas trong nước giải khát và duy trì hệ đệm pH trong máu người.',
    },
  ],
  '1-8-15': [
    {
      formula: 'H₃PO₄',
      nameVi: 'Axit photphoric',
      nameEn: 'Phosphoric Acid',
      equation: '4P + 5O₂ + 6H₂O → 4H₃PO₄  (qua P₂O₅ + 3H₂O → 2H₃PO₄)',
      condition: 'Đốt Photpho rồi hợp nước',
      reactionType: 'Tổng hợp axit trung bình 3 nấc',
      bondType: 'Cộng hóa trị có cực',
      phenomenonVi: 'Tạo chất rắn tinh thể trong suốt hoặc dung dịch sánh không màu, không độc ở nồng độ thực phẩm.',
      applicationVi: 'Sản xuất phân lân superphotphat, chống gỉ kim loại và phụ gia nước giải khát.',
    },
  ],
  '1-8-11': [
    {
      formula: 'NaOH',
      nameVi: 'Natri hiđroxit (Xút ăn da)',
      nameEn: 'Sodium Hydroxide',
      equation: '2Na + 2H₂O → 2NaOH + H₂↑',
      condition: 'Điều kiện thường',
      reactionType: 'Kim loại kiềm tác dụng mãnh liệt với nước',
      bondType: 'Liên kết ion (Na⁺ và nhóm OH⁻)',
      phenomenonVi: 'Mẩu Natri chạy nhanh trên mặt nước, nóng chảy thành giọt tròn sáng bạc, sủi bọt khí H₂ mạnh và làm dung dịch hóa hồng với phenolphtalein.',
      applicationVi: 'Sản xuất xà phòng, giấy, tơ nhân tạo, tinh chế nhôm và thông tắc đường ống.',
    },
  ],
  '1-8-19': [
    {
      formula: 'KOH',
      nameVi: 'Kali hiđroxit',
      nameEn: 'Potassium Hydroxide',
      equation: '2K + 2H₂O → 2KOH + H₂↑',
      condition: 'Điều kiện thường',
      reactionType: 'Phản ứng thế tỏa nhiệt rất mạnh',
      bondType: 'Liên kết ion',
      phenomenonVi: 'Kali phản ứng dữ dội với nước kèm ngọn lửa màu tím hoa cà đặc trưng, tạo dung dịch kiềm mạnh KOH.',
      applicationVi: 'Sản xuất xà phòng lỏng, chất điện phân trong pin kiềm và phân bón lỏng.',
    },
  ],
  '1-8-20': [
    {
      formula: 'Ca(OH)₂',
      nameVi: 'Canxi hiđroxit (Vôi tôi / Nước vôi trong)',
      nameEn: 'Calcium Hydroxide',
      equation: 'Ca + 2H₂O → Ca(OH)₂ + H₂↑  (hoặc CaO + H₂O → Ca(OH)₂)',
      condition: 'Điều kiện thường',
      reactionType: 'Phản ứng tạo bazơ kiềm thổ',
      bondType: 'Liên kết ion',
      phenomenonVi: 'Sủi bọt khí H₂ và tạo dung dịch vẩn đục trắng ít tan; phần trong suốt là nước vôi trong.',
      applicationVi: 'Vữa xây dựng, khử chua đất, làm mềm nước và thuốc thử nhận biết khí CO₂.',
    },
  ],
  '1-8-29': [
    {
      formula: 'Cu(OH)₂',
      nameVi: 'Đồng (II) hiđroxit',
      nameEn: 'Copper(II) Hydroxide',
      equation: 'Cu²⁺ + 2OH⁻ → Cu(OH)₂↓  (từ muối CuSO₄ + 2NaOH)',
      condition: 'Phản ứng trao đổi ion trong dung dịch',
      bondType: 'Liên kết ion – phối trí',
      reactionType: 'Phản ứng kết tủa đặc trưng',
      phenomenonVi: 'Xuất hiện kết tủa keo màu xanh lam đặc trưng; đun nóng bị phân hủy thành CuO màu đen và nước.',
      applicationVi: 'Nhận biết ancol đa chức (glixerol, glucozơ) và chế tạo thuốc diệt nấm nông nghiệp.',
    },
  ],
  '1-8-26': [
    {
      formula: 'Fe(OH)₃',
      nameVi: 'Sắt (III) hiđroxit',
      nameEn: 'Iron(III) Hydroxide',
      equation: 'Fe³⁺ + 3OH⁻ → Fe(OH)₃↓',
      condition: 'Phản ứng trao đổi ion trong dung dịch nước',
      reactionType: 'Phản ứng tạo kết tủa bazơ không tan',
      bondType: 'Liên kết ion',
      phenomenonVi: 'Tạo kết tủa màu nâu đỏ rất đặc trưng giúp nhận biết nhanh ion sắt (III).',
      applicationVi: 'Lọc hấp phụ asen trong xử lý nước sạch và điều chế oxit sắt tinh khiết.',
    },
  ],
  '6-8-20': [
    {
      formula: 'CaCO₃',
      nameVi: 'Canxi cacbonat (Đá vôi)',
      nameEn: 'Calcium Carbonate',
      equation: 'CaO + CO₂ → CaCO₃  (hoặc Ca(OH)₂ + CO₂ → CaCO₃↓ + H₂O)',
      condition: 'Điều kiện thường / đun nhẹ',
      reactionType: 'Phản ứng hóa hợp / kết tủa',
      bondType: 'Liên kết ion (Ca²⁺ và CO₃²⁻)',
      phenomenonVi: 'Tạo kết tủa rắn màu trắng không tan trong nước, sủi bọt khí CO₂ mạnh khi nhỏ axit HCl.',
      applicationVi: 'Thành phần chính của đá vôi, đá hoa cương, ngọc trai, sản xuất xi măng và phấn viết bảng.',
    },
  ],
  '6-8-11': [
    {
      formula: 'Na₂CO₃',
      nameVi: 'Natri cacbonat (Sođa)',
      nameEn: 'Sodium Carbonate',
      equation: '2NaOH + CO₂ → Na₂CO₃ + H₂O',
      condition: 'Sục CO₂ vào dung dịch NaOH dư',
      reactionType: 'Phản ứng tạo muối trung hòa',
      bondType: 'Liên kết ion',
      phenomenonVi: 'Chất rắn tinh thể trắng, tan tốt trong nước tạo dung dịch có môi trường kiềm nhẹ.',
      applicationVi: 'Sản xuất thủy tinh, xà phòng, chất tẩy rửa và làm mềm nước cứng.',
    },
  ],
  '8-16-56': [
    {
      formula: 'BaSO₄',
      nameVi: 'Bari sunfat',
      nameEn: 'Barium Sulfate',
      equation: 'Ba²⁺ + SO₄²⁻ → BaSO₄↓',
      condition: 'Phản ứng trao đổi ion trong dung dịch',
      reactionType: 'Phản ứng kết tủa không tan trong cả axit mạnh',
      bondType: 'Liên kết ion rất bền',
      phenomenonVi: 'Xuất hiện kết tủa trắng mịn không tan trong nước và các axit mạnh như HCl, HNO₃.',
      applicationVi: 'Thuốc uống cản quang chụp X-quang dạ dày, chất độn sơn trắng và dung dịch khoan dầu khí.',
    },
  ],
  '8-16-29': [
    {
      formula: 'CuSO₄',
      nameVi: 'Đồng (II) sunfat',
      nameEn: 'Copper(II) Sulfate',
      equation: 'Cu + 2H₂SO₄ (đặc) → CuSO₄ + SO₂↑ + 2H₂O',
      condition: 'Đun nóng với H₂SO₄ đặc',
      reactionType: 'Phản ứng oxi hóa – khử',
      bondType: 'Liên kết ion',
      phenomenonVi: 'Tạo tinh thể ngậm nước CuSO₄·5H₂O màu xanh lam rực rỡ; dạng khan có màu trắng.',
      applicationVi: 'Diệt rêu tảo hồ bơi, thuốc trừ nấm Bordeaux, mạ điện đồng và phát hiện vết nước.',
    },
  ],
  '8-19-25': [
    {
      formula: 'KMnO₄',
      nameVi: 'Kali pemanganat (Thuốc tím)',
      nameEn: 'Potassium Permanganate',
      equation: '2MnO₂ + 4KOH + O₂ → 2K₂MnO₄ + 2H₂O → KMnO₄ (điện phân)',
      condition: 'Oxi hóa nóng chảy kết hợp điện phân',
      reactionType: 'Tổng hợp chất oxi hóa mạnh',
      bondType: 'Liên kết ion (K⁺ và MnO₄⁻)',
      phenomenonVi: 'Tinh thể màu tím đen ánh kim, chỉ một hạt nhỏ hòa tan tạo dung dịch màu tím hồng rực rỡ.',
      applicationVi: 'Sát trùng rửa rau quả/vết thương, xử lý nước sinh hoạt và điều chế khí O₂ trong phòng thí nghiệm.',
    },
  ],
  '7-8-47': [
    {
      formula: 'AgNO₃',
      nameVi: 'Bạc nitrat',
      nameEn: 'Silver Nitrate',
      equation: '3Ag + 4HNO₃ (loãng) → 3AgNO₃ + NO↑ + 2H₂O',
      condition: 'Điều kiện thường / đun nhẹ',
      reactionType: 'Phản ứng oxi hóa – khử',
      bondType: 'Liên kết ion',
      phenomenonVi: 'Tinh thể trắng tan mạnh trong nước; là thuốc thử vàng nhận biết các ion Cl⁻, Br⁻, I⁻.',
      applicationVi: 'Tráng gương bạc, nhiếp ảnh truyền thống và nhận biết nhóm chức anđehit (phản ứng tráng bạc).',
    },
  ],
  '1-7-17': [
    {
      formula: 'NH₄Cl',
      nameVi: 'Amoni clorua',
      nameEn: 'Ammonium Chloride',
      equation: 'NH₃ + HCl → NH₄Cl',
      condition: 'Điều kiện thường',
      reactionType: 'Phản ứng hóa hợp axit – bazơ pha khí',
      bondType: 'Liên kết ion (NH₄⁺ và Cl⁻)',
      phenomenonVi: 'Hai luồng khí không màu NH₃ và HCl gặp nhau lập tức tạo đám khói trắng đặc trưng.',
      applicationVi: 'Chất điện phân trong pin khô kẽm-cacbon, chất trợ hàn thiếc và phân bón đạm.',
    },
  ],

  // ======================= 4 NGUYÊN TỐ =======================
  '1-6-8-11': [
    {
      formula: 'NaHCO₃',
      nameVi: 'Natri hiđrocacbonat (Muối nở / Baking soda)',
      nameEn: 'Sodium Bicarbonate',
      equation: 'NaCl + NH₃ + CO₂ + H₂O → NaHCO₃↓ + NH₄Cl  (quy trình Solvay)',
      condition: 'Dung dịch bão hòa muối ăn và amoniac',
      reactionType: 'Tổng hợp muối axit lưỡng tính',
      bondType: 'Liên kết ion',
      phenomenonVi: 'Bột tinh thể trắng mịn, vừa phản ứng với axit (giải phóng CO₂) vừa phản ứng với kiềm.',
      applicationVi: 'Bột nở làm bánh, thuốc giảm đau dạ dày (trung hòa axit dư) và bình chữa cháy bột.',
    },
  ],
  '1-6-7-8': [
    {
      formula: '(NH₂)₂CO',
      nameVi: 'Urê (Cacbamit)',
      nameEn: 'Urea',
      equation: '2NH₃ + CO₂ → (NH₂)₂CO + H₂O',
      condition: '180–200 °C, áp suất cao 150–200 atm',
      reactionType: 'Tổng hợp hữu cơ từ chất vô cơ (mở ra ngành Hóa hữu cơ hiện đại)',
      bondType: 'Cộng hóa trị có cực',
      phenomenonVi: 'Tinh thể trắng hình hạt, tan rất tốt trong nước và có hàm lượng Nitơ cao nhất (46%).',
      applicationVi: 'Loại phân đạm quan trọng bậc nhất thế giới và nguyên liệu sản xuất nhựa, mỹ phẩm dưỡng ẩm.',
    },
  ],
  '1-7-8-16': [
    {
      formula: '(NH₄)₂SO₄',
      nameVi: 'Amoni sunfat (Đạm SA)',
      nameEn: 'Ammonium Sulfate',
      equation: '2NH₃ + H₂SO₄ → (NH₄)₂SO₄',
      condition: 'Phản ứng trung hòa trực tiếp',
      reactionType: 'Phản ứng axit – bazơ',
      bondType: 'Liên kết ion',
      phenomenonVi: 'Tinh thể trắng dễ tan trong nước, cung cấp đồng thời cả Nitơ và Lưu huỳnh cho cây trồng.',
      applicationVi: 'Phân bón nông nghiệp giàu lưu huỳnh (đạm SA) và tách chiết protein trong sinh hóa.',
    },
  ],
  '1-6-8-20': [
    {
      formula: 'Ca(HCO₃)₂',
      nameVi: 'Canxi hiđrocacbonat',
      nameEn: 'Calcium Bicarbonate',
      equation: 'CaCO₃ + CO₂ + H₂O ⇌ Ca(HCO₃)₂',
      condition: 'Sục dư khí CO₂ vào huyền phù đá vôi trong nước',
      reactionType: 'Phản ứng thuận nghịch tạo muối axit tan (cơ chế hình thành hang động thạch nhũ)',
      bondType: 'Liên kết ion (chỉ tồn tại trong dung dịch)',
      phenomenonVi: 'Kết tủa trắng CaCO₃ tan dần tạo dung dịch trong suốt; đun sôi lại kết tủa đá vôi.',
      applicationVi: 'Giải thích hiện tượng xâm thực núi đá vôi, tạo thạch nhũ hang động và tính cứng tạm thời của nước.',
    },
  ],
};

// Default valences for rule-based binary metal + nonmetal synthesizer
const METAL_VALENCE: Record<number, { v: number; nameVi: string }> = {
  3: { v: 1, nameVi: 'Liti' },
  4: { v: 2, nameVi: 'Beri' },
  11: { v: 1, nameVi: 'Natri' },
  12: { v: 2, nameVi: 'Magie' },
  13: { v: 3, nameVi: 'Nhôm' },
  19: { v: 1, nameVi: 'Kali' },
  20: { v: 2, nameVi: 'Canxi' },
  25: { v: 2, nameVi: 'Mangan (II)' },
  26: { v: 3, nameVi: 'Sắt (III)' },
  28: { v: 2, nameVi: 'Niken (II)' },
  29: { v: 2, nameVi: 'Đồng (II)' },
  30: { v: 2, nameVi: 'Kẽm' },
  37: { v: 1, nameVi: 'Rubiđi' },
  38: { v: 2, nameVi: 'Stronti' },
  47: { v: 1, nameVi: 'Bạc' },
  50: { v: 2, nameVi: 'Thiếc (II)' },
  55: { v: 1, nameVi: 'Xesi' },
  56: { v: 2, nameVi: 'Bari' },
  82: { v: 2, nameVi: 'Chì (II)' },
};

const NONMETAL_ANION: Record<
  number,
  { v: number; diatomic: boolean; suffixVi: string; suffixEn: string; sym: string }
> = {
  8: { v: 2, diatomic: true, suffixVi: 'oxit', suffixEn: 'Oxide', sym: 'O' },
  9: { v: 1, diatomic: true, suffixVi: 'florua', suffixEn: 'Fluoride', sym: 'F' },
  16: { v: 2, diatomic: false, suffixVi: 'sunfua', suffixEn: 'Sulfide', sym: 'S' },
  17: { v: 1, diatomic: true, suffixVi: 'clorua', suffixEn: 'Chloride', sym: 'Cl' },
  35: { v: 1, diatomic: true, suffixVi: 'bromua', suffixEn: 'Bromide', sym: 'Br' },
  53: { v: 1, diatomic: true, suffixVi: 'iotua', suffixEn: 'Iodide', sym: 'I' },
};

// Inert/noble elements that refuse normal combination
const NOBLE_GASES = new Set([2, 10, 18, 36, 54, 86, 118]);
const SUPER_INERT_METALS = new Set([78, 79]); // Pt, Au don't oxidize directly with O2 or S

export const SUGGESTED_COMBOS: { label: string; desc: string; numbers: number[] }[] = [
  { label: 'H + O', desc: 'Nước (H₂O)', numbers: [1, 8] },
  { label: 'Na + Cl', desc: 'Muối ăn (NaCl)', numbers: [11, 17] },
  { label: 'Fe + O', desc: 'Oxit sắt từ (Fe₃O₄)', numbers: [26, 8] },
  { label: 'H + S + O', desc: 'Axit sunfuric (H₂SO₄)', numbers: [1, 16, 8] },
  { label: 'Ca + C + O', desc: 'Đá vôi (CaCO₃)', numbers: [20, 6, 8] },
  { label: 'Na + H + C + O', desc: 'Baking soda (NaHCO₃)', numbers: [11, 1, 6, 8] },
  { label: 'He + O', desc: 'Thử khí hiếm (Không kết hợp)', numbers: [2, 8] },
];

export function combineElements(atomicNumbers: number[]): CombineResult {
  const unique = [...new Set(atomicNumbers)].filter((n) => Boolean(ELEMENTS_BY_NUMBER[n]));
  if (unique.length < 2) {
    return {
      success: false,
      products: [],
      reasonVi: 'Vui lòng chọn ít nhất 2 nguyên tố khác nhau để tiến hành phản ứng kết hợp.',
    };
  }

  // 1. Check noble gases first — classic chemistry rule!
  const nobleFound = unique.find((n) => NOBLE_GASES.has(n));
  if (nobleFound) {
    const el = ELEMENTS_BY_NUMBER[nobleFound];
    return {
      success: false,
      products: [],
      reasonVi: `Khí hiếm ${el.nameVi} (${el.symbol}) có lớp vỏ electron ngoài cùng đã bão hòa bền vững nên trơ về mặt hóa học, không thể kết hợp trực tiếp với các nguyên tố đã chọn.`,
      suggestions: [
        { label: 'H + O → H₂O', numbers: [1, 8] },
        { label: 'Na + Cl → NaCl', numbers: [11, 17] },
      ],
    };
  }

  // 2. Check curated database (covers 2, 3, and 4-element syntheses accurately!)
  const key = makeKey(unique);
  if (CURATED_REACTIONS[key]) {
    return {
      success: true,
      products: CURATED_REACTIONS[key],
      reasonVi: 'Phản ứng kết hợp thành công!',
    };
  }

  // 3. Intelligent binary Metal + Active Nonmetal (Oxide / Halide / Sulfide) balancer
  if (unique.length === 2) {
    const [a, b] = unique;
    const metalNum = METAL_VALENCE[a] ? a : METAL_VALENCE[b] ? b : null;
    const nonNum = NONMETAL_ANION[a] ? a : NONMETAL_ANION[b] ? b : null;

    if (metalNum && nonNum && metalNum !== nonNum) {
      // Gold / Platinum won't combine directly with Oxygen or Sulfur
      if (SUPER_INERT_METALS.has(metalNum) && (nonNum === 8 || nonNum === 16)) {
        const mEl = ELEMENTS_BY_NUMBER[metalNum];
        const nEl = ELEMENTS_BY_NUMBER[nonNum];
        return {
          success: false,
          products: [],
          reasonVi: `${mEl.nameVi} (${mEl.symbol}) là kim loại quý cực kỳ trơ hóa học, không phản ứng trực tiếp với ${nEl.nameVi} (${nEl.symbol}) kể cả khi nung nóng.`,
          suggestions: [
            { label: 'Fe + O → Fe₃O₄', numbers: [26, 8] },
            { label: 'Cu + O → CuO', numbers: [29, 8] },
          ],
        };
      }

      const mEl = ELEMENTS_BY_NUMBER[metalNum];
      const nEl = ELEMENTS_BY_NUMBER[nonNum];
      const mVal = METAL_VALENCE[metalNum];
      const nInfo = NONMETAL_ANION[nonNum];

      const g = gcd(mVal.v, nInfo.v);
      const mSub = nInfo.v / g;
      const nSub = mVal.v / g;
      const formula = `${mEl.symbol}${toSub(mSub)}${nInfo.sym}${toSub(nSub)}`;

      // Balance equation: coeffM * M + coeffX * X2 (or X) -> coeffP * M_mSub X_nSub
      let eq: string;
      if (nInfo.diatomic) {
        const coeffP = nSub % 2 === 0 ? 1 : 2;
        const coeffM = coeffP * mSub;
        const coeffX = (coeffP * nSub) / 2;
        const cM = coeffM > 1 ? String(coeffM) : '';
        const cX = coeffX > 1 ? String(coeffX) : '';
        const cP = coeffP > 1 ? String(coeffP) : '';
        eq = `${cM}${mEl.symbol} + ${cX}${nInfo.sym}₂ → ${cP}${formula}`;
      } else {
        const cM = mSub > 1 ? String(mSub) : '';
        const cX = nSub > 1 ? String(nSub) : '';
        eq = `${cM}${mEl.symbol} + ${cX}${nInfo.sym} → ${formula}`;
      }

      return {
        success: true,
        products: [
          {
            formula,
            nameVi: `${mVal.nameVi} ${nInfo.suffixVi}`,
            nameEn: `${mEl.nameEn} ${nInfo.suffixEn}`,
            equation: eq,
            condition: 'Đun nóng (t°)',
            reactionType: 'Phản ứng hóa hợp · Oxi hóa – khử giữa kim loại và phi kim',
            bondType: 'Liên kết ion',
            phenomenonVi: `Kim loại ${mEl.nameVi} nhường electron cho phi kim ${nEl.nameVi}, tạo thành hợp chất tinh thể ion bền vững ${formula}.`,
            applicationVi: `Hợp chất muối/oxit vô cơ ${formula} ứng dụng trong tổng hợp hóa chất, luyện kim và phòng thí nghiệm.`,
          },
        ],
        reasonVi: 'Phản ứng kết hợp thành công!',
      };
    }

    // Check if both are metals -> alloys, not chemical reaction
    const elA: ChemicalElement = ELEMENTS_BY_NUMBER[a];
    const elB: ChemicalElement = ELEMENTS_BY_NUMBER[b];
    const isMetal = (c: ChemicalElement) =>
      ['alkali-metal', 'alkaline-earth', 'transition-metal', 'post-transition', 'lanthanide', 'actinide'].includes(c.category);

    if (isMetal(elA) && isMetal(elB)) {
      return {
        success: false,
        products: [],
        reasonVi: `Cả ${elA.nameVi} (${elA.symbol}) và ${elB.nameVi} (${elB.symbol}) đều là kim loại có xu hướng nhường electron, nên không tạo phản ứng hóa hợp trực tiếp với nhau (chỉ có thể nấu chảy trộn thành hợp kim vật lý).`,
        suggestions: [
          { label: `${elA.symbol} + O`, numbers: [elA.number, 8] },
          { label: `${elA.symbol} + Cl`, numbers: [elA.number, 17] },
        ],
      };
    }
  }

  // Fallback: Cannot combine
  const names = unique.map((n) => ELEMENTS_BY_NUMBER[n].symbol).join(' + ');
  return {
    success: false,
    products: [],
    reasonVi: `Tổ hợp ${names} không tạo thành phản ứng kết hợp hóa học bền vững trực tiếp ở điều kiện phổ thông. Hãy thử thay đổi nguyên tố hoặc chọn một tổ hợp gợi ý bên dưới.`,
    suggestions: [
      { label: 'H + O → H₂O', numbers: [1, 8] },
      { label: 'H + S + O → H₂SO₄', numbers: [1, 16, 8] },
      { label: 'Na + H + C + O → NaHCO₃', numbers: [11, 1, 6, 8] },
    ],
  };
}
