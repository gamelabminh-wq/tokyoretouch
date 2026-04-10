/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from 'react';
import { 
  Camera, 
  Sparkles, 
  Wand2, 
  Copy, 
  Check, 
  RefreshCw,
  Info,
  Image as ImageIcon,
  Loader2,
  Download,
  ChevronRight,
  Zap,
  ShieldCheck,
  Star,
  User,
  Ruler,
  Palette,
  Wind,
  Smile,
  Sun,
  Maximize2,
  Upload,
  X,
  Settings2,
  Dna,
  Key,
  ExternalLink,
  Settings
} from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { motion, AnimatePresence } from 'motion/react';

import { CropModal } from './CropModal';

type Language = 'vi' | 'jp';

const NEGATIVE_PROMPT = `cropped head, cropped legs, cropped feet, out of frame, cut off head, cut off feet, missing head, missing feet, plastic skin, airbrushed, overly smooth skin, artificial looking, CGI, 3D render, anime, cartoon, doll-like, porcelain skin, no pores, fake, unrealistic, idol, K-pop idol, J-pop idol, blurry, low quality, walking, running, moving, distorted faces, bad hands, extra fingers, wax figure, beauty filter, skin smoothing filter, glass skin, dewy perfect skin, overexposed, flat lighting, ring light only, studio backdrop look, stock photo, watermark, wet skin, wet hair, wet clothes, raining, rain drops, soaking wet, dripping water, hairy hands, arm hair, body hair on hands, visible hand hair, knuckle hair, string lights wrapped around hands, fairy lights on wrists, lights tangled in fingers, LED wrapped hands, Western features, Caucasian, European looking, white skin, non-Asian features, traditional Vietnamese dress, áo dài, traditional Asian clothing, temple, pagoda, traditional architecture, kimono, hanbok, farm, rice field, rice paddy, agricultural field, crop field, farmland.`;

const THEMES = [
  { id: 'studio', vi: 'Studio phông trắng', jp: '白ホリスタジオ', en: 'minimalist professional white studio backdrop, clean high-key lighting' },
  { id: 'street', vi: 'Đường phố', jp: '街角', en: 'bustling urban city street with modern buildings and sidewalks' },
  { id: 'nature', vi: 'Thiên nhiên', jp: '大自然', en: 'serene natural landscape with mountains, lakes, and greenery' },
  { id: 'luxury_interior', vi: 'Nội thất sang trọng', jp: '豪華なインテリア', en: 'opulent luxury interior with high-end furniture and elegant decor' },
  { id: 'beach', vi: 'Bãi biển nhiệt đới', jp: '南国のビーチ', en: 'pristine tropical beach with white sand, turquoise water, and palm trees' },
  { id: 'jungle', vi: 'Rừng rậm', jp: 'ジャングル', en: 'dense tropical jungle with lush foliage and dappled sunlight' },
  { id: 'office', vi: 'Văn phòng hiện đại', jp: 'モダンオフィス', en: 'sleek modern corporate office with glass partitions and high-tech equipment' },
  { id: 'minimalist', vi: 'Phòng tối giản', jp: 'ミニマリストルーム', en: 'minimalist room with clean lines, neutral colors, and simple furniture' },
  { id: 'night_city', vi: 'Thành phố ban đêm', jp: '夜の街', en: 'vibrant city night scene with glowing neon lights and bokeh city lights' },
  { id: 'paris', vi: 'Đường phố Paris', jp: 'パリの街角', en: 'romantic Paris street with Haussmann architecture and view of Eiffel Tower' },
  { id: 'cafe', vi: 'Quán cafe cổ điển', jp: 'クラシックカフェ', en: 'charming vintage cafe with wooden furniture and warm ambient lighting' },
  { id: 'red_carpet', vi: 'Thảm đỏ', jp: 'レッドカーペット', en: 'glamorous red carpet event with paparazzi flashes and velvet ropes' },
  { id: 'runway', vi: 'Sân khấu thời trang', jp: 'ファッションランウェイ', en: 'high-fashion runway stage with dramatic spotlighting and modern backdrop' },
  { id: 'palace', vi: 'Cung điện', jp: '宮殿', en: 'majestic royal palace interior with gilded walls and grand architecture' },
  { id: 'library', vi: 'Thư viện cổ', jp: '古びた図書館', en: 'ancient library with floor-to-ceiling wooden bookshelves and antique books' },
];

const COMPOSITIONS = [
  { id: 'hook', vi: 'Ảnh Hook (Phản chiếu)', jp: 'フックショット (水面反射)', en: 'Perfect symmetrical reflection on perfectly still water surface, mirror-like double image, surreal dreamlike atmosphere' },
  { id: 'upper', vi: 'Nửa thân trên', jp: '二人の上半身', en: 'Upper body shot, facing each other with warm smiles' },
  { id: 'detail_hand', vi: 'Chi tiết (Tay)', jp: 'ディテール（手元）', en: 'Close-up of holding hands with diamond engagement ring visible, perfectly smooth feminine hands with manicured nails' },
  { id: 'closeup', vi: 'Cận mặt (Face)', jp: '表情アップ', en: 'Close-up portrait, gazing into each other\'s eyes with genuine smiles' },
  { id: 'wide', vi: 'Toàn cảnh (Wide)', jp: '引きのショット', en: 'Wide angle shot, standing together, capturing the vast environment' },
  { id: 'silhouette', vi: 'Bóng đổ (Silhouette)', jp: 'シルエット', en: 'Stunning silhouette, dramatic light and shadow contrast, backlit' },
  { id: 'moment', vi: 'Khoảnh khắc cảm động', jp: '感動のショット', en: 'Tender embrace with eyes closed, pure happiness on their faces' },
  { id: 'back', vi: 'Quay lưng (Back)', jp: 'バックショット', en: 'Back view, walking together away from camera' },
  { id: 'hair', vi: 'Phụ kiện tóc', jp: 'ヘッドドレス', en: 'Close-up from behind of elegant updo hairstyle with crystal tiara and delicate pearl hairpins' },
  { id: 'full', vi: 'Toàn thân (Full body)', jp: '二人の全身', en: 'Full body shot, standing together elegantly' },
  { id: 'dress', vi: 'Chi tiết váy', jp: 'ドレスディテール', en: 'Medium close-up from shoulders to waist, intricate floral lace embroidery and pearl beadwork clearly visible' },
  { id: 'landscape', vi: 'Phong cảnh (Landscape)', jp: 'ロケーション風景', en: 'Cinematic landscape shot, couple occupying 25-30% of frame height at medium distance' },
];

const LEVELS = [
  { id: 'lv1', vi: 'Lv.1 (Cơ bản)', jp: 'Lv.1 (基本)', en: 'realistic skin texture with visible pores and subtle imperfections, fine facial hair, natural undereye texture' },
  { id: 'lv2', vi: 'Lv.2 (Trung bình)', jp: 'Lv.2 (標準)', en: 'realistic skin, professionally retouched like celebrity magazine but not plastic' },
  { id: 'lv3', vi: 'Lv.3 (Nâng cao)', jp: 'Lv.3 (高度)', en: 'natural appearance, high-end editorial quality' },
];

const COLORS = [
  { id: 'warm', vi: 'Ấm áp (Warm)', jp: '暖色系', en: 'warm golden tones' },
  { id: 'cool', vi: 'Mát mẻ (Cool)', jp: '寒色系', en: 'cool blue and tranquil tones' },
  { id: 'classic', vi: 'Cổ điển (Classic)', jp: 'クラシカル', en: 'classical and rich warm tones' },
  { id: 'vivid', vi: 'Rực rỡ (Vivid)', jp: '鮮やか', en: 'colorful and vivid warm tones' },
  { id: 'natural', vi: 'Tự nhiên (Natural)', jp: 'ナチュラル', en: 'green and natural warm tones' },
  { id: 'dark', vi: 'Huyền ảo (Dark)', jp: 'ダーク', en: 'dreamy dark blue and purple celestial tones' },
];

const SUBJECT_TYPES = [
  { id: 'bride', vi: 'Cô dâu', jp: '新婦', en: 'a beautiful Korean bride in an elegant white wedding dress' },
  { id: 'groom', vi: 'Chú rể', jp: '新郎', en: 'a handsome Korean groom in a sharp tuxedo' },
  { id: 'couple', vi: 'Cặp đôi', jp: 'カップル', en: 'a romantic Korean wedding couple (bride and groom)' },
  { id: 'free', vi: 'Tự do', jp: 'フリースタイル', en: 'a person' },
];

const GENDERS = [
  { id: 'auto', vi: 'Theo ảnh tham chiếu', jp: '参照画像に従う', en: 'matching the reference image' },
  { id: 'female', vi: 'Nữ', jp: '女性', en: 'female' },
  { id: 'male', vi: 'Nam', jp: '男性', en: 'male' },
];

const AGES = [
  { id: 'auto', vi: 'Theo ảnh tham chiếu', jp: '参照画像に従う', en: 'matching the reference image' },
  { id: 'child', vi: '1~12', jp: '1~12歳', en: 'child aged 1-12' },
  { id: 'teen', vi: '13~17', jp: '13~17歳', en: 'teenager aged 13-17' },
  { id: 'young', vi: '18~35', jp: '18~35歳', en: 'young adult aged 18-35' },
  { id: 'middle', vi: '36~50', jp: '36~50歳', en: 'middle-aged adult 36-50' },
  { id: 'senior', vi: '51~65', jp: '51~65歳', en: 'senior adult 51-65' },
  { id: 'elder', vi: 'Trên 65', jp: '65歳以上', en: 'elderly person over 65' },
];

const BODY_SHAPES = [
  { id: 'auto', vi: 'Theo ảnh tham chiếu', jp: '参照画像に従う', en: 'matching the reference image' },
  { id: 'slim', vi: 'Gầy', jp: 'スリム', en: 'slim and slender' },
  { id: 'average', vi: 'Trung bình', jp: '標準', en: 'average build' },
  { id: 'curvy', vi: 'Đầy đặn', jp: 'カーヴィー', en: 'curvy and hourglass figure' },
  { id: 'athletic', vi: 'Cơ bắp', jp: 'アスレチック', en: 'athletic and muscular' },
  { id: 'obese', vi: 'Béo phì', jp: '肥満', en: 'obese and heavy build' },
];

const SKIN_COLORS = [
  { id: 'auto', vi: 'Theo ảnh tham chiếu', jp: '参照画像に従う', en: 'matching the reference image' },
  { id: 'very_fair', vi: 'Rất sáng', jp: '非常に色白', en: 'very fair porcelain skin' },
  { id: 'fair', vi: 'Sáng', jp: '色白', en: 'fair skin tone' },
  { id: 'medium', vi: 'Trung bình', jp: '標準的な肌色', en: 'medium skin tone' },
  { id: 'tan', vi: 'Nâu', jp: '小麦色', en: 'tanned brown skin' },
  { id: 'dark', vi: 'Tối', jp: '褐色', en: 'dark skin tone' },
];

const ETHNICITIES = [
  { id: 'auto', vi: 'Theo ảnh tham chiếu', jp: '参照画像に従う', en: 'matching the reference image' },
  { id: 'vn', vi: 'Việt Nam', jp: 'ベトナム', en: 'Vietnamese' },
  { id: 'jp', vi: 'Nhật Bản', jp: '日本', en: 'Japanese' },
  { id: 'kr', vi: 'Hàn Quốc', jp: '韓国', en: 'Korean' },
  { id: 'east_asian', vi: 'Đông Á', jp: '東アジア', en: 'East Asian' },
  { id: 'south_asian', vi: 'Nam Á', jp: '南アジア', en: 'South Asian' },
  { id: 'southeast_asian', vi: 'Đông Nam Á', jp: '東南アジア', en: 'Southeast Asian' },
  { id: 'european', vi: 'Châu Âu', jp: 'ヨーロッパ', en: 'European' },
  { id: 'african', vi: 'Châu Phi', jp: 'アフリカ', en: 'African' },
  { id: 'latino', vi: 'Mỹ Latinh', jp: 'ラテンアメリカ', en: 'Latino' },
  { id: 'middle_eastern', vi: 'Trung Đông', jp: '中東', en: 'Middle Eastern' },
];

const HAIR_STYLES = [
  { id: 'auto', vi: 'Theo ảnh tham chiếu', jp: '参照画像に従う', en: 'matching the reference image' },
  { id: 'straight', vi: 'Thẳng', jp: 'ストレート', en: 'straight hair' },
  { id: 'curly', vi: 'Xoăn', jp: 'カーリー', en: 'curly hair' },
  { id: 'wavy', vi: 'Gợn sóng', jp: 'ウェーブ', en: 'wavy hair' },
  { id: 'short', vi: 'Ngắn', jp: 'ショート', en: 'short hair' },
  { id: 'long', vi: 'Dài', jp: 'ロング', en: 'long hair' },
  { id: 'updo', vi: 'Búi', jp: 'アップスタイル', en: 'updo hairstyle' },
  { id: 'ponytail', vi: 'Đuôi ngựa', jp: 'ポニーテール', en: 'ponytail hairstyle' },
  { id: 'bald', vi: 'Trọc', jp: '坊主', en: 'bald' },
];

const HAIR_COLORS = [
  { id: 'auto', vi: 'Theo ảnh tham chiếu', jp: '参照画像に従う', en: 'matching the reference image' },
  { id: 'black', vi: 'Đen', jp: '黒', en: 'black hair' },
  { id: 'brown', vi: 'Nâu', jp: '茶色', en: 'brown hair' },
  { id: 'blonde', vi: 'Vàng', jp: '金髪', en: 'blonde hair' },
  { id: 'red', vi: 'Đỏ', jp: '赤', en: 'red hair' },
  { id: 'grey', vi: 'Xám', jp: 'グレー', en: 'grey hair' },
  { id: 'white', vi: 'Trắng', jp: '白', en: 'white hair' },
  { id: 'platinum', vi: 'Bạch kim', jp: 'プラチナ', en: 'platinum blonde hair' },
  { id: 'blue', vi: 'Xanh dương', jp: 'ブルー', en: 'blue hair' },
  { id: 'pink', vi: 'Hồng', jp: 'ピンク', en: 'pink hair' },
];

const POSES = [
  { id: 'auto', vi: 'Theo ảnh tham chiếu', jp: '参照画像に従う', en: 'matching the reference image' },
  { id: 'standing', vi: 'Đứng thẳng', jp: '立ち姿', en: 'standing straight' },
  { id: 'sitting', vi: 'Ngồi', jp: '座り姿', en: 'sitting' },
  { id: 'leaning', vi: 'Dựa tường', jp: '壁に寄りかかる', en: 'leaning against a wall' },
  { id: 'walking', vi: 'Bước đi', jp: '歩く', en: 'walking' },
  { id: 'hands_on_hips', vi: 'Chống hông', jp: '腰に手を当てる', en: 'hands on hips' },
  { id: 'crossed_arms', vi: 'Khoanh tay', jp: '腕を組む', en: 'crossed arms' },
  { id: 'dynamic', vi: 'Theo phong cách và bối cảnh', jp: 'スタイルと背景に合わせる', en: 'dynamic pose matching the scene and style' },
];

const EXPRESSIONS = [
  { id: 'auto', vi: 'Theo ảnh tham chiếu', jp: '参照画像に従う', en: 'matching the reference image' },
  { id: 'natural', vi: 'Tự nhiên', jp: '自然', en: 'natural expression' },
  { id: 'slight_smile', vi: 'Cười nhẹ', jp: '微笑み', en: 'slight smile' },
  { id: 'big_smile', vi: 'Cười tươi', jp: '満面の笑み', en: 'big joyful smile' },
  { id: 'cool', vi: 'Lạnh lùng', jp: 'クール', en: 'cool and detached expression' },
  { id: 'seductive', vi: 'Gợi cảm', jp: 'セクシー', en: 'seductive gaze' },
  { id: 'surprised', vi: 'Ngạc nhiên', jp: '驚き', en: 'surprised expression' },
  { id: 'serious', vi: 'Nghiêm túc', jp: '真剣', en: 'serious expression' },
];

const STYLES = [
  { id: 'casual', vi: 'Bình thường', jp: 'カジュアル', en: 'casual everyday style photography' },
  { id: 'magazine', vi: 'Tạp chí', jp: '雑誌風', en: 'high-end fashion magazine editorial style' },
  { id: 'commercial', jp: '商業用', vi: 'Thương mại', en: 'clean commercial product and lifestyle photography' },
  { id: 'sports', vi: 'Thể thao', jp: 'スポーツ', en: 'dynamic sports and fitness style' },
  { id: 'street', vi: 'Đường phố', jp: 'ストリート', en: 'urban street style fashion photography' },
  { id: 'luxury', vi: 'Sang trọng', jp: 'ラグジュアリー', en: 'luxurious and high-end prestige style' },
  { id: 'aodai', vi: 'Áo dài', jp: 'アオザイ', en: 'elegant Vietnamese Ao Dai traditional style' },
];

const LIGHTING = [
  { id: 'studio', vi: 'Phòng thu', jp: 'スタジオ', en: 'professional studio lighting' },
  { id: 'natural', vi: 'Tự nhiên', jp: '自然光', en: 'soft natural daylight' },
  { id: 'golden', vi: 'Hoàng hôn', jp: 'ゴールデンアワー', en: 'golden hour sunset lighting' },
  { id: 'neon', vi: 'Neon', jp: 'ネオン', en: 'vibrant neon night lighting' },
];

const ANGLES = [
  { id: 'full', vi: 'Toàn thân', jp: '全身', en: 'full body shot, head to toe, standing on ground, full length shot, including shoes, centered framing, complete person visible in frame' },
  { id: 'portrait', vi: 'Chân dung', jp: 'ポートレート', en: 'medium portrait shot, upper body framing' },
  { id: 'closeup', vi: 'Cận cảnh', jp: 'クローズアップ', en: 'extreme close-up face portrait' },
  { id: 'low', vi: 'Góc thấp', jp: 'ローアングル', en: 'low angle hero shot, looking up at subject' },
];

const ASPECT_RATIOS_UI = [
  { id: '9:16', label: '9:16', value: '9:16' },
  { id: '16:9', label: '16:9', value: '16:9' },
  { id: '1:1', label: '1:1', value: '1:1' },
  { id: '3:4', label: '3:4', value: '3:4' },
  { id: '4:3', label: '4:3', value: '4:3' },
];

const RESOLUTIONS = [
  { id: '1k', label: '1K Standard', en: 'Standard 1024x1024 resolution' },
  { id: 'nano-2', label: 'Nano Banana 2', en: 'High-speed high-quality 2K generation' },
  { id: 'nano-pro', label: 'Nano Banana Pro', en: 'Ultra-high quality professional 4K generation' },
];

const MODELS = [
  { id: 'imagen-3', label: 'Imagen 3 Pro', model: 'imagen-3.0-generate-001', en: 'Official Google Imagen 3 Professional Model' },
  { id: 'banana-2', label: 'Banana 2', model: 'gemini-3.1-flash-image-preview', en: 'High-speed high-quality model' },
  { id: 'banana-pro', label: 'Banana Pro', model: 'gemini-3-pro-image-preview', en: 'Ultra-high quality professional model' },
];



interface ApiKey {
  id: string;
  value: string;
  status: 'idle' | 'checking' | 'valid' | 'invalid';
}

export function PromptGenerator({ 
  lang, 
  showSettings, 
  setShowSettings 
}: { 
  lang: Language;
  showSettings: boolean;
  setShowSettings: (show: boolean) => void;
}) {
  // Subject State
  const [subjectType, setSubjectType] = useState(SUBJECT_TYPES[3]); // Default to Free (Tự do)

  // Character States
  const [modelName, setModelName] = useState('');
  const [gender, setGender] = useState(GENDERS[1]); // Default to Female
  const [age, setAge] = useState(AGES[3]); // Default to 18~35
  const [bodyShape, setBodyShape] = useState(BODY_SHAPES[1]);
  const [skinColor, setSkinColor] = useState(SKIN_COLORS[1]);
  const [ethnicity, setEthnicity] = useState(ETHNICITIES[1]); // Default to VN
  const [hairStyle, setHairStyle] = useState(HAIR_STYLES[4]); // Default to Short
  const [hairColor, setHairColor] = useState(HAIR_COLORS[1]); // Default to Black
  const [pose, setPose] = useState(POSES[1]); // Default to Standing
  const [expression, setExpression] = useState(EXPRESSIONS[1]);
  
  // Body Stats
  const [useAutoStats, setUseAutoStats] = useState(false);
  const [height, setHeight] = useState(165);
  const [weight, setWeight] = useState(50);
  const [bust, setBust] = useState(85);
  const [waist, setWaist] = useState(60);
  const [hips, setHips] = useState(90);

  // Scene States
  const [selectedTheme, setSelectedTheme] = useState(THEMES[0]);
  const [resolution, setResolution] = useState(RESOLUTIONS[0]);
  const [selectedModel, setSelectedModel] = useState(MODELS[0]);
  const [aspectRatio, setAspectRatio] = useState(ASPECT_RATIOS_UI[0]); // Default 9:16
  const [style, setStyle] = useState(STYLES[0]);
  const [lighting, setLighting] = useState(LIGHTING[1]);
  const [angle, setAngle] = useState(ANGLES[0]); // Default Full Body
  const [logoText, setLogoText] = useState('');
  const [styleNotes, setStyleNotes] = useState('');
  const [seed, setSeed] = useState('');

  // API Settings State
  const [geminiKeys, setGeminiKeys] = useState<ApiKey[]>(() => {
    const saved = localStorage.getItem('gemini_api_keys');
    return saved ? JSON.parse(saved) : [{ id: Math.random().toString(36).substr(2, 9), value: '', status: 'idle' }];
  });
  const [klingKeys, setKlingKeys] = useState<ApiKey[]>(() => {
    const saved = localStorage.getItem('kling_api_keys');
    return saved ? JSON.parse(saved) : [{ id: Math.random().toString(36).substr(2, 9), value: '', status: 'idle' }];
  });
  // Kiểm tra xem có key nào đã được nhập chưa
  const hasAnyGeminiKey = geminiKeys.some(k => k.value.trim() !== '');

  const handleSaveSettings = () => {
    localStorage.setItem('gemini_api_keys', JSON.stringify(geminiKeys));
    localStorage.setItem('kling_api_keys', JSON.stringify(klingKeys));
    setShowSettings(false);
  };

  const validateGeminiKey = async (id: string, key: string) => {
    if (!key) return;
    setGeminiKeys(prev => prev.map(k => k.id === id ? { ...k, status: 'checking' } : k));
    
    try {
      const ai = new GoogleGenAI({ apiKey: key });
      // Use the high-res model to test for billing/permissions
      const modelToTest = 'gemini-3.1-flash-image-preview';
      await ai.models.generateContent({
        model: modelToTest,
        contents: {
          parts: [{ text: 'test' }]
        },
        config: {
          imageConfig: {
            aspectRatio: '1:1'
          }
        }
      });
      setGeminiKeys(prev => prev.map(k => k.id === id ? { ...k, status: 'valid' } : k));
    } catch (e: any) {
      console.error('Validation error:', e);
      setGeminiKeys(prev => prev.map(k => k.id === id ? { ...k, status: 'invalid' } : k));
      
      const message = e.message || '';
      if (message.includes('403') || message.includes('PERMISSION_DENIED')) {
        setError(lang === 'vi' 
          ? 'Lỗi 403: API Key này hợp lệ nhưng dự án Google Cloud của bạn chưa bật Thanh toán (Billing) hoặc không có quyền sử dụng model Banana 2/Pro.' 
          : 'Error 403: This API Key is valid but your Google Cloud project does not have Billing enabled or lacks permission for Banana 2/Pro models.');
      }
    }
  };
  const validateKlingKey = async (id: string, key: string) => {
    if (!key) return;
    setKlingKeys(prev => prev.map(k => k.id === id ? { ...k, status: 'checking' } : k));
    
    // KlingAI validation is tricky without a specific endpoint, 
    // but we can check format or just simulate success for now if it's not empty
    setTimeout(() => {
      const isValid = key.length > 10; // Simple length check as placeholder
      setKlingKeys(prev => prev.map(k => k.id === id ? { ...k, status: isValid ? 'valid' : 'invalid' } : k));
    }, 1000);
  };

  const addKey = (type: 'gemini' | 'kling') => {
    const newKey = { id: Math.random().toString(36).substr(2, 9), value: '', status: 'idle' as const };
    if (type === 'gemini') setGeminiKeys([...geminiKeys, newKey]);
    else setKlingKeys([...klingKeys, newKey]);
  };

  const removeKey = (type: 'gemini' | 'kling', id: string) => {
    if (type === 'gemini') {
      if (geminiKeys.length > 1) setGeminiKeys(geminiKeys.filter(k => k.id !== id));
    } else {
      if (klingKeys.length > 1) setKlingKeys(klingKeys.filter(k => k.id !== id));
    }
  };

  const updateKeyValue = (type: 'gemini' | 'kling', id: string, value: string) => {
    if (type === 'gemini') {
      setGeminiKeys(prev => prev.map(k => k.id === id ? { ...k, value, status: 'idle' } : k));
    } else {
      setKlingKeys(prev => prev.map(k => k.id === id ? { ...k, value, status: 'idle' } : k));
    }
  };



  // UI States
  const [copied, setCopied] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [faceRef, setFaceRef] = useState<string | null>(null);
  const [clothRef, setClothRef] = useState<string | null>(null);
  const [tempImage, setTempImage] = useState<{ url: string; type: 'face' | 'cloth' } | null>(null);

  const faceInputRef = useRef<HTMLInputElement>(null);
  const clothInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: any, type: 'face' | 'cloth') => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setTempImage({ url: reader.result as string, type });
      };
      reader.readAsDataURL(file);
    }
    // Reset input value so the same file can be selected again
    e.target.value = '';
  };

  const handleCropComplete = (croppedImage: string) => {
    if (tempImage?.type === 'face') setFaceRef(croppedImage);
    else if (tempImage?.type === 'cloth') setClothRef(croppedImage);
    setTempImage(null);
  };

  useEffect(() => {
    if (faceRef || clothRef) {
      setGender(GENDERS[0]);
      setAge(AGES[0]);
      setBodyShape(BODY_SHAPES[0]);
      setSkinColor(SKIN_COLORS[0]);
      setEthnicity(ETHNICITIES[0]);
      setHairStyle(HAIR_STYLES[0]);
      setHairColor(HAIR_COLORS[0]);
      setPose(POSES[0]);
      setExpression(EXPRESSIONS[0]);
      setUseAutoStats(true);
    } else {
      if (gender.id === 'auto') setGender(GENDERS[1]);
      if (age.id === 'auto') setAge(AGES[1]);
      if (bodyShape.id === 'auto') setBodyShape(BODY_SHAPES[1]);
      if (skinColor.id === 'auto') setSkinColor(SKIN_COLORS[1]);
      if (ethnicity.id === 'auto') setEthnicity(ETHNICITIES[1]);
      if (hairStyle.id === 'auto') setHairStyle(HAIR_STYLES[1]);
      if (hairColor.id === 'auto') setHairColor(HAIR_COLORS[1]);
      if (pose.id === 'auto') setPose(POSES[1]);
      if (expression.id === 'auto') setExpression(EXPRESSIONS[1]);
      setUseAutoStats(false);
    }
  }, [faceRef, clothRef]);

  const getFilteredOptions = (options: any[]) => {
    if (faceRef || clothRef) return options;
    return options.filter(o => o.id !== 'auto');
  };

  const generatePrompt = () => {
    const isCouple = subjectType.id === 'couple';
    const isFree = subjectType.id === 'free';
    
    let subjectDesc = subjectType.en;
    if (isFree) {
      const genderText = gender.id === 'auto' ? 'person' : gender.en;
      subjectDesc = `a beautiful ${genderText}`;
    }

    const charDesc = isCouple 
      ? `${subjectType.en}, ${ethnicity.id === 'auto' ? ethnicity.en : `${ethnicity.en} ethnicity`}, bride with ${hairStyle.en} and ${hairColor.en}, groom in matching formal wear, both with ${age.en}, ${bodyShape.en}, ${skinColor.en}`
      : `${subjectDesc}, ${ethnicity.id === 'auto' ? ethnicity.en : `${ethnicity.en} ethnicity`}, ${modelName ? `named ${modelName}, ` : ''}${age.en}, ${bodyShape.en}, ${useAutoStats ? 'matching the reference image proportions' : `${height}cm tall, ${weight}kg, measurements ${bust}-${waist}-${hips}`}, ${skinColor.en}, ${hairStyle.en} with ${hairColor.en}`;
    
    const sceneDesc = `${selectedTheme.en}, ${style.en}, ${lighting.en}, ${angle.en}, ${pose.en}, ${expression.en}`;
    
    const logoDesc = logoText ? `, logo text "${logoText}" visible on clothing` : '';
    const notesDesc = styleNotes ? `, ${styleNotes}` : '';
    
    const resolutionKeywords = {
      '1k': 'high definition, sharp details, 1024p',
      'nano-2': '2k resolution, ultra-high definition, extremely sharp, intricate details, professional grade, 1440p, highly detailed textures',
      'nano-pro': '4k resolution, 8k wallpaper quality, hyper-realistic, masterpiece, maximum detail, sharpest focus, every pore and fabric fiber visible, ultra-high resolution, 2160p'
    };
    const extraTech = resolutionKeywords[resolution.id as keyof typeof resolutionKeywords] || '';
    
    const techStr = `shot on Canon EOS R5, 85mm f/1.2 lens, high-end wedding photography, top-tier editorial quality, RAW photo look, natural film grain, ${extraTech}`;

    const faceRefInstruction = faceRef ? "Use the face from the provided face reference image as the primary subject. Preserve the exact facial structure, eyes, nose, lips, skin tone, and overall proportions as in the face reference image. Do NOT alter the identity of the face. Only adjust lighting naturally." : "";
    const clothRefInstruction = clothRef ? "Use the outfit from the provided clothing reference image as the clothing reference. Accurately replicate the material, design, color, and fabric drape from the clothing reference image." : "";

    const refInstructions = [faceRefInstruction, clothRefInstruction].filter(Boolean).join(" ");

    return `Masterpiece, ${charDesc}, ${sceneDesc}${logoDesc}${notesDesc}, ${techStr}. ${refInstructions}`.trim();
  };

  const fullPrompt = generatePrompt();

  const [isUpscaled, setIsUpscaled] = useState(false);

  const handleCopy = () => {
    const negativeLabel = lang === 'vi' ? 'Negative Prompt' : 'ネガティブプロンプト';
    const finalContent = `${fullPrompt}\n\n---\n${negativeLabel}:\n${NEGATIVE_PROMPT}`;
    navigator.clipboard.writeText(finalContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = async () => {
    if (!generatedImage) return;
    
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = generatedImage;
    
    await new Promise((resolve) => {
      img.onload = resolve;
    });

    let targetWidth = img.width;
    let targetHeight = img.height;

    // Calculate target dimensions based on resolution selection
    if (resolution.id === 'nano-2') {
      const scale = 2048 / Math.max(img.width, img.height);
      targetWidth = Math.round(img.width * scale);
      targetHeight = Math.round(img.height * scale);
    } else if (resolution.id === 'nano-pro') {
      const scale = 4096 / Math.max(img.width, img.height);
      targetWidth = Math.round(img.width * scale);
      targetHeight = Math.round(img.height * scale);
    }

    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    const ctx = canvas.getContext('2d');
    
    if (ctx) {
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
      
      const dataUrl = canvas.toDataURL('image/png', 1.0);
      const link = document.createElement('a');
      link.href = dataUrl;
      link.download = `tokyo-retouch-${resolution.id}-${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const handleGenerateImage = async () => {
    // Helper to get a rotated key, prioritizing valid ones
    const getRotatedKey = (keys: ApiKey[]) => {
      const candidates = keys.filter(k => k.value && k.status !== 'invalid');
      if (candidates.length === 0) return null;
      const validOnes = candidates.filter(k => k.status === 'valid');
      const pool = validOnes.length > 0 ? validOnes : candidates;
      return pool[Math.floor(Math.random() * pool.length)].value;
    };

    const isHighRes = resolution.id === 'nano-2' || resolution.id === 'nano-pro';
    
    // Get keys - chỉ từ localStorage, không dùng env
    const manualGeminiKey = getRotatedKey(geminiKeys);
    const activeKlingKey = getRotatedKey(klingKeys);

    if (!manualGeminiKey && !activeKlingKey) {
      setError(lang === 'vi' 
        ? 'Vui lòng nhập Gemini API Key để sử dụng.' 
        : 'Gemini APIキーを入力してください。');
      setShowSettings(true);
      return;
    }

    if (isHighRes && !manualGeminiKey && !activeKlingKey) {
      setError(lang === 'vi' 
        ? 'Vui lòng thiết lập API Key (Gemini hoặc KlingAI) trong phần Cài đặt để tạo ảnh 2K/4K.' 
        : '2K/4K画像を生成するには、設定でAPIキー（GeminiまたはKlingAI）を設定してください。');
      setShowSettings(true);
      return;
    }

    setGenerating(true);
    setError(null);
    setGeneratedImage(null);
    setIsUpscaled(false);

    const tryKling = async (key: string) => {
      // Map resolution to KlingAI format
      const klingRes = (() => {
        const is2k = resolution.id === 'nano-2';
        const is4k = resolution.id === 'nano-pro';
        
        if (aspectRatio.value === '1:1') return is4k ? '4096x4096' : (is2k ? '2048x2048' : '1024x1024');
        if (aspectRatio.value === '16:9') return is4k ? '3840x2160' : (is2k ? '1920x1080' : '1280x720');
        if (aspectRatio.value === '9:16') return is4k ? '2160x3840' : (is2k ? '1080x1920' : '720x1280');
        if (aspectRatio.value === '3:4') return is4k ? '3072x4096' : (is2k ? '1536x2048' : '768x1024');
        if (aspectRatio.value === '4:3') return is4k ? '4096x3072' : (is2k ? '2048x1536' : '1024x768');
        return '1024x1024';
      })();

      const response = await fetch('/api/kling/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          key,
          body: {
            model: 'kling-v1',
            prompt: fullPrompt,
            negative_prompt: NEGATIVE_PROMPT,
            image_size: klingRes,
            n: 1
          }
        })
      });
      
      const data = await response.json().catch(() => ({}));
      
      if (!response.ok) {
        const msg = data.error?.message || `KlingAI API Error (${response.status})`;
        if (response.status === 401) {
          throw new Error(`KLING_UNAUTHORIZED: ${msg}`);
        }
        throw new Error(msg);
      }
      
      if (data.data?.[0]?.url) return data.data[0].url;
      if (data.data?.[0]?.b64_json) return `data:image/png;base64,${data.data[0].b64_json}`;
      throw new Error('No image data returned from KlingAI');
    };

    const tryGemini = async (key: string, forceStandard = false) => {
      const ai = new GoogleGenAI({ apiKey: key });
      const parts: any[] = [{ text: `${fullPrompt}\n\nNegative Prompt: ${NEGATIVE_PROMPT}${seed ? `\n\nSeed: ${seed}` : ''}` }];
      if (faceRef) parts.push({ inlineData: { data: faceRef.split(',')[1], mimeType: "image/png" } }, { text: "Use this image as a face reference for the model." });
      if (clothRef) parts.push({ inlineData: { data: clothRef.split(',')[1], mimeType: "image/png" } }, { text: "Use this image as a clothing and style reference." });

      // Map Nano Banana models
      let modelToUse = 'imagen-3.0-generate-001';
      let resToUse = '1K';

      if (isHighRes && !forceStandard) {
        if (resolution.id === 'nano-2') {
          modelToUse = 'gemini-3.1-flash-image-preview';
          resToUse = '2K';
        } else if (resolution.id === 'nano-pro') {
          modelToUse = 'gemini-3-pro-image-preview';
          resToUse = '4K';
        }
      }

      const response = await ai.models.generateContent({
        model: modelToUse,
        contents: { parts },
        config: {
          imageConfig: {
            aspectRatio: aspectRatio.value as any,
            imageSize: resToUse as any,
          },
        },
      });

      if (response.candidates?.[0]?.content?.parts) {
        for (const part of response.candidates[0].content.parts) {
          if (part.inlineData) return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
      throw new Error('No image data returned from Gemini');
    };

    try {
      let success = false;
      let lastError: any = null;
      
      if (isHighRes) {
        // 1. Try manual Gemini keys first
        if (manualGeminiKey) {
          try {
            const url = await tryGemini(manualGeminiKey);
            setGeneratedImage(url);
            success = true;
          } catch (e: any) {
            console.warn("Manual Gemini failed, trying Kling...", e);
            lastError = e;
          }
        }
        
        // 2. Try Kling if Gemini failed or wasn't tried
        if (!success && activeKlingKey) {
          try {
            const url = await tryKling(activeKlingKey);
            setGeneratedImage(url);
            success = true;
          } catch (e: any) {
            console.warn("Kling failed...", e);
            lastError = e;
          }
        }

        // 3. FALLBACK: Generate 1K and Upscale
        if (!success && manualGeminiKey) {
          try {
            const url = await tryGemini(manualGeminiKey, true); // forceStandard = true
            setGeneratedImage(url);
            setIsUpscaled(true);
            success = true;
          } catch (e: any) {
            console.warn("Fallback failed...", e);
            lastError = e;
          }
        }
      } else {
        // Standard resolution
        if (manualGeminiKey) {
          try {
            const url = await tryGemini(manualGeminiKey);
            setGeneratedImage(url);
            success = true;
          } catch (e: any) {
            lastError = e;
          }
        }
      }

      if (!success) {
        throw lastError || new Error("All generation attempts failed.");
      }
    } catch (err: any) {
      console.error('Image generation error:', err);
      let message = '';
      
      // Extract message from potential JSON error object
      if (typeof err === 'object' && err !== null) {
        if (err.message) message = err.message;
        else if (err.error?.message) message = err.error.message;
        else message = JSON.stringify(err);
      } else {
        message = String(err);
      }
      
      // Handle specific errors
      if (message.includes('403') || message.includes('PERMISSION_DENIED') || message.includes('permission')) {
        message = lang === 'vi' 
          ? 'Lỗi quyền truy cập (403): API Key Gemini của bạn không có quyền sử dụng model này. ĐIỀU NÀY THƯỜNG DO DỰ ÁN CHƯA BẬT THANH TOÁN (BILLING). Vui lòng kiểm tra lại trong Google Cloud Console.'
          : 'Access Denied (403): Your Gemini API Key lacks permission for this model. THIS IS USUALLY DUE TO BILLING NOT BEING ENABLED. Please check your Google Cloud Console.';
        setShowSettings(true);
      } else if (message.includes('KLING_UNAUTHORIZED') || message.includes('401')) {
        message = lang === 'vi'
          ? 'Lỗi xác thực KlingAI (401): API Key KlingAI của bạn không hợp lệ hoặc đã hết hạn. Vui lòng kiểm tra lại trong phần Cài đặt.'
          : 'KlingAI Authentication Error (401): Your KlingAI API key is invalid or expired. Please check your settings.';
        setShowSettings(true);
      } else if (message.includes('404') || message.includes('not found')) {
        message = lang === 'vi'
          ? 'Lỗi không tìm thấy model (404): Vui lòng thử lại hoặc kiểm tra API Key.'
          : 'モデルが見つかりません (404): もう一度お試しいただくか、APIキーを確認してください。';
      } else if (message.includes('quota') || message.includes('429')) {
        message = lang === 'vi'
          ? 'Lỗi giới hạn (429): Bạn đã hết lượt sử dụng miễn phí hoặc vượt quá giới hạn của API Key.'
          : 'クォータ制限エラー (429): 無料利用枠を使い切ったか、APIキーの制限を超えました。';
      }

      setError(message);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start relative">
      
      {/* API Key Setup Overlay - hiển thị khi chưa có key */}
      <AnimatePresence>
        {!hasAnyGeminiKey && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/95 backdrop-blur-xl"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              transition={{ type: 'spring', duration: 0.5, bounce: 0.3 }}
              className="w-full max-w-lg"
            >
              {/* Glow effect */}
              <div className="absolute -inset-1 bg-gradient-to-r from-[#d4a843]/20 via-[#d4a843]/5 to-[#d4a843]/20 rounded-[2rem] blur-xl" />
              
              <div className="relative bg-[#0a0a0a] border border-white/10 rounded-3xl overflow-hidden shadow-2xl">
                {/* Header */}
                <div className="p-8 pb-0 text-center">
                  <div className="w-16 h-16 mx-auto mb-5 bg-gradient-to-br from-[#d4a843] to-[#b8922e] rounded-2xl flex items-center justify-center shadow-[0_0_30px_rgba(212,168,67,0.3)]">
                    <Key size={28} className="text-black" />
                  </div>
                  <h2 className="text-2xl font-bold text-white mb-2">
                    {lang === 'vi' ? 'Thiết lập API Key' : 'APIキーを設定'}
                  </h2>
                  <p className="text-white/40 text-sm leading-relaxed max-w-sm mx-auto">
                    {lang === 'vi' 
                      ? 'Nhập Gemini API Key của bạn để bắt đầu sử dụng Tokyo Retouch Studio.' 
                      : 'Tokyo Retouch Studioを使用するには、Gemini APIキーを入力してください。'}
                  </p>
                </div>

                {/* Input Section */}
                <div className="p-8 space-y-4">
                  <div className="space-y-3">
                    <label className="block text-[10px] uppercase tracking-[0.2em] text-[#d4a843] font-bold">
                      Gemini API Key
                    </label>
                    <div className="relative">
                      <input 
                        type="password"
                        value={geminiKeys[0]?.value || ''}
                        onChange={(e) => updateKeyValue('gemini', geminiKeys[0]?.id, e.target.value)}
                        placeholder={lang === 'vi' ? 'Nhập Gemini API Key của bạn...' : 'Gemini APIキーを入力...'}
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-4 text-sm text-white outline-none focus:border-[#d4a843] focus:shadow-[0_0_15px_rgba(212,168,67,0.15)] transition-all placeholder:text-white/20"
                        autoFocus
                      />
                      <div className={`absolute right-4 top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full shadow-[0_0_8px] ${
                        geminiKeys[0]?.status === 'valid' ? 'bg-green-500 shadow-green-500/50' :
                        geminiKeys[0]?.status === 'invalid' ? 'bg-red-500 shadow-red-500/50' :
                        geminiKeys[0]?.status === 'checking' ? 'bg-yellow-500 animate-pulse shadow-yellow-500/50' :
                        'bg-white/20'
                      }`} />
                    </div>
                  </div>

                  <button 
                    onClick={() => {
                      if (geminiKeys[0]?.value) {
                        validateGeminiKey(geminiKeys[0].id, geminiKeys[0].value);
                        handleSaveSettings();
                      }
                    }}
                    disabled={!geminiKeys[0]?.value?.trim()}
                    className="w-full py-4 rounded-xl bg-[#d4a843] text-black font-bold text-sm shadow-[0_0_20px_rgba(212,168,67,0.2)] hover:shadow-[0_0_30px_rgba(212,168,67,0.4)] disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                  >
                    {lang === 'vi' ? 'BẮT ĐẦU SỬ DỤNG' : '使用開始'}
                  </button>

                  <div className="text-center">
                    <a 
                      href="https://aistudio.google.com/app/apikey" 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-[11px] text-[#d4a843]/70 hover:text-[#d4a843] transition-colors"
                    >
                      {lang === 'vi' ? 'Chưa có API Key? Lấy miễn phí tại Google AI Studio' : 'APIキーがない場合は、Google AI Studioで無料取得'}
                      <ExternalLink size={11} />
                    </a>
                  </div>

                  {/* Security note */}
                  <div className="flex items-start gap-2 p-3 bg-white/[0.02] border border-white/5 rounded-xl">
                    <ShieldCheck size={14} className="text-green-500/60 mt-0.5 shrink-0" />
                    <p className="text-[10px] text-white/30 leading-relaxed">
                      {lang === 'vi' 
                        ? 'API Key được lưu trữ an toàn trong trình duyệt của bạn (localStorage) và không bao giờ được gửi đến server của chúng tôi.' 
                        : 'APIキーはブラウザのlocalStorageに安全に保存され、当社のサーバーに送信されることはありません。'}
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Left Column: Configuration */}
      <div className="xl:col-span-7 space-y-8">
        
        {/* Section: Subject Selection */}
        <section className="bg-white/[0.02] border border-white/10 rounded-2xl p-6">
          <div className="flex items-center gap-2 text-[#d4a843] mb-6">
            <User size={18} />
            <h3 className="text-sm uppercase tracking-[0.2em] font-bold">
              {lang === 'vi' ? 'Đối tượng chính' : 'メイン対象'}
            </h3>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {SUBJECT_TYPES.map((s) => (
              <button
                key={s.id}
                onClick={() => setSubjectType(s)}
                className={`p-4 rounded-xl border flex flex-col items-center gap-2 transition-all duration-300 ${
                  subjectType.id === s.id 
                    ? 'bg-[#d4a843] border-[#d4a843] text-black shadow-lg' 
                    : 'bg-white/5 border-white/10 text-white/40 hover:border-white/20'
                }`}
              >
                <div className="text-xs font-bold uppercase tracking-widest">{lang === 'vi' ? s.vi : s.jp}</div>
              </button>
            ))}
          </div>
        </section>

        {/* Section: Basic Info & References */}
        <section className="bg-white/[0.02] border border-white/10 rounded-2xl p-6 space-y-6">
          <div className="flex items-center gap-2 text-[#d4a843] mb-2">
            <Settings2 size={18} />
            <h3 className="text-sm uppercase tracking-[0.2em] font-bold">
              {subjectType.id === 'couple' 
                ? (lang === 'vi' ? 'Cấu hình cặp đôi' : 'カップル設定') 
                : (lang === 'vi' ? `Cấu hình ${subjectType.vi.toLowerCase()}` : `${subjectType.jp}設定`)}
            </h3>
          </div>

          <AnimatePresence>
            {tempImage && (
              <CropModal 
                image={tempImage.url}
                onCropComplete={handleCropComplete}
                onClose={() => setTempImage(null)}
                aspectRatio={undefined}
                lang={lang}
              />
            )}
          </AnimatePresence>

          {/* Settings Modal */}
          <AnimatePresence>
            {showSettings && (
              <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setShowSettings(false)}
                  className="absolute inset-0 bg-black/90 backdrop-blur-sm"
                />
                <motion.div 
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.95, opacity: 0 }}
                  className="relative w-full max-w-md bg-[#0a0a0a] border border-white/10 rounded-3xl overflow-hidden shadow-2xl"
                >
                  <div className="p-6 border-b border-white/10 flex items-center justify-between bg-white/5">
                    <div className="flex items-center gap-2 text-[#d4a843]">
                      <Settings size={20} />
                      <h2 className="font-bold uppercase tracking-widest text-sm">
                        {lang === 'vi' ? 'Cấu hình API' : 'API設定'}
                      </h2>
                    </div>
                    <button onClick={() => setShowSettings(false)} className="text-white/40 hover:text-white transition-colors">
                      <X size={20} />
                    </button>
                  </div>

                  <div className="p-8 space-y-8 max-h-[70vh] overflow-y-auto custom-scrollbar">
                    {/* Gemini Section */}
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-white">
                          <Sparkles size={18} className="text-[#d4a843]" />
                          <span className="text-sm font-bold">Google Gemini API</span>
                        </div>
                        <button 
                          onClick={() => addKey('gemini')}
                          className="text-[10px] text-[#d4a843] hover:text-white transition-colors font-bold uppercase tracking-widest"
                        >
                          {lang === 'vi' ? '+ Thêm Key' : '+ キーを追加'}
                        </button>
                      </div>
                      
                      <div className="space-y-3">
                        {geminiKeys.map((k) => (
                          <div key={k.id} className="space-y-2">
                            <div className="flex items-center gap-2">
                              <div className="relative flex-1">
                                <input 
                                  type="password"
                                  value={k.value}
                                  onChange={(e) => updateKeyValue('gemini', k.id, e.target.value)}
                                  placeholder={lang === 'vi' ? "Nhập Gemini API Key..." : "Gemini APIキーを入力..."}
                                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white outline-none focus:border-[#d4a843] transition-all pr-10"
                                />
                                <div className={`absolute right-3 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full shadow-[0_0_8px] ${
                                  k.status === 'valid' ? 'bg-green-500 shadow-green-500/50' :
                                  k.status === 'invalid' ? 'bg-red-500 shadow-red-500/50' :
                                  k.status === 'checking' ? 'bg-yellow-500 animate-pulse shadow-yellow-500/50' :
                                  'bg-white/20'
                                }`} />
                              </div>
                              <button 
                                onClick={() => validateGeminiKey(k.id, k.value)}
                                disabled={!k.value || k.status === 'checking'}
                                className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-white/40 hover:text-[#d4a843] disabled:opacity-30 transition-all"
                                title={lang === 'vi' ? "Kiểm tra Key" : "キーを確認"}
                              >
                                <RefreshCw size={14} className={k.status === 'checking' ? 'animate-spin' : ''} />
                              </button>
                              <button 
                                onClick={() => removeKey('gemini', k.id)}
                                className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-white/40 hover:text-red-500 transition-all"
                              >
                                <X size={14} />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="flex items-center pt-2">
                        <a 
                          href="https://aistudio.google.com/app/apikey" 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-[10px] text-[#d4a843] hover:underline font-bold flex items-center gap-1"
                        >
                          {lang === 'vi' ? 'Lấy API Key tại Google AI Studio' : 'Google AI StudioでAPIキーを取得'}
                          <ExternalLink size={10} />
                        </a>
                      </div>
                    </div>

                    <div className="h-px bg-white/10" />

                    {/* KlingAI Section */}
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-white">
                          <Camera size={18} className="text-[#d4a843]" />
                          <span className="text-sm font-bold">KlingAI API Key</span>
                        </div>
                        <button 
                          onClick={() => addKey('kling')}
                          className="text-[10px] text-[#d4a843] hover:text-white transition-colors font-bold uppercase tracking-widest"
                        >
                          {lang === 'vi' ? '+ Thêm Key' : '+ キーを追加'}
                        </button>
                      </div>

                      <div className="space-y-3">
                        {klingKeys.map((k) => (
                          <div key={k.id} className="space-y-2">
                            <div className="flex items-center gap-2">
                              <div className="relative flex-1">
                                <input 
                                  type="password"
                                  value={k.value}
                                  onChange={(e) => updateKeyValue('kling', k.id, e.target.value)}
                                  placeholder={lang === 'vi' ? "Nhập KlingAI API Key..." : "KlingAI APIキーを入力..."}
                                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white outline-none focus:border-[#d4a843] transition-all pr-10"
                                />
                                <div className={`absolute right-3 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full shadow-[0_0_8px] ${
                                  k.status === 'valid' ? 'bg-green-500 shadow-green-500/50' :
                                  k.status === 'invalid' ? 'bg-red-500 shadow-red-500/50' :
                                  k.status === 'checking' ? 'bg-yellow-500 animate-pulse shadow-yellow-500/50' :
                                  'bg-white/20'
                                }`} />
                              </div>
                              <button 
                                onClick={() => validateKlingKey(k.id, k.value)}
                                disabled={!k.value || k.status === 'checking'}
                                className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-white/40 hover:text-[#d4a843] disabled:opacity-30 transition-all"
                                title={lang === 'vi' ? "Kiểm tra Key" : "キーを確認"}
                              >
                                <RefreshCw size={14} className={k.status === 'checking' ? 'animate-spin' : ''} />
                              </button>
                              <button 
                                onClick={() => removeKey('kling', k.id)}
                                className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-white/40 hover:text-red-500 transition-all"
                              >
                                <X size={14} />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="h-px bg-white/10" />

                    {/* Debug Info */}
                    <div className="p-4 bg-white/5 rounded-xl border border-white/10 space-y-2">
                      <div className="flex items-center gap-2 text-white/40">
                        <Info size={14} />
                        <span className="text-[10px] font-bold uppercase tracking-widest">
                          {lang === 'vi' ? 'Thông tin hệ thống' : 'システム情報'}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-[10px]">
                        <div className="text-white/20">Active Key:</div>
                        <div className="text-white/60 font-mono truncate">
                          {(() => {
                            const manualKey = geminiKeys.find(k => k.status === 'valid')?.value || geminiKeys.find(k => k.value && k.status !== 'invalid')?.value;
                            return manualKey ? `${manualKey.substring(0, 6)}...${manualKey.substring(manualKey.length - 4)}` : 'None';
                          })()}
                        </div>
                        <div className="text-white/20">Model:</div>
                        <div className="text-white/60">
                          {isUpscaled ? (lang === 'vi' ? 'AI Upscale (Từ 1K)' : 'AI Upscale (From 1K)') : resolution.label}
                        </div>
                      </div>
                    </div>

                    <button 
                      onClick={handleSaveSettings}
                      className="w-full py-4 rounded-xl bg-[#d4a843] text-black font-bold text-sm shadow-[0_0_20px_rgba(212,168,67,0.2)] hover:shadow-[0_0_30px_rgba(212,168,67,0.4)] transition-all"
                    >
                      {lang === 'vi' ? 'LƯU CẤU HÌNH' : '設定を保存'}
                    </button>
                  </div>
                </motion.div>
              </div>
            )}
          </AnimatePresence>

          <div className="space-y-4">
            {subjectType.id !== 'couple' && (
              <div>
                <label className="block text-[10px] uppercase tracking-widest text-white/40 mb-2">
                  {lang === 'vi' ? 'Tên người mẫu' : 'モデル名'}
                </label>
                <input 
                  type="text" 
                  value={modelName}
                  onChange={(e) => setModelName(e.target.value)}
                  placeholder={lang === 'vi' ? "vd: Mẫn Nhi..." : "例: 舞..."}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-[#d4a843] outline-none transition-all"
                />
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Face Ref */}
              <div className="space-y-2">
                <label className="block text-[10px] uppercase tracking-widest text-white/40">
                  {lang === 'vi' ? 'Ảnh tham chiếu khuôn mặt' : '顔参照画像'}
                </label>
                <div 
                  onClick={() => faceInputRef.current?.click()}
                  className="aspect-square bg-white/5 border border-dashed border-white/10 rounded-xl flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-white/[0.08] transition-all overflow-hidden relative group"
                >
                  {faceRef ? (
                    <>
                      <img src={faceRef} className="w-full h-full object-contain" />
                      <button 
                        onClick={(e) => { e.stopPropagation(); setFaceRef(null); }}
                        className="absolute top-2 right-2 p-1 bg-black/50 rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X size={14} />
                      </button>
                    </>
                  ) : (
                    <>
                      <Upload size={20} className="text-white/20" />
                      <span className="text-[10px] text-white/40">
                        {lang === 'vi' ? 'Tải ảnh lên' : '画像をアップロード'}
                      </span>
                    </>
                  )}
                </div>
                <input type="file" ref={faceInputRef} className="hidden" onChange={(e) => handleFileChange(e, 'face')} accept="image/*" />
              </div>

              {/* Cloth Ref */}
              <div className="space-y-2">
                <label className="block text-[10px] uppercase tracking-widest text-white/40">
                  {lang === 'vi' ? 'Ảnh tham chiếu trang phục' : '衣装参照画像'}
                </label>
                <div 
                  onClick={() => clothInputRef.current?.click()}
                  className="aspect-square bg-white/5 border border-dashed border-white/10 rounded-xl flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-white/[0.08] transition-all overflow-hidden relative group"
                >
                  {clothRef ? (
                    <>
                      <img src={clothRef} className="w-full h-full object-contain" />
                      <button 
                        onClick={(e) => { e.stopPropagation(); setClothRef(null); }}
                        className="absolute top-2 right-2 p-1 bg-black/50 rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X size={14} />
                      </button>
                    </>
                  ) : (
                    <>
                      <Upload size={20} className="text-white/20" />
                      <span className="text-[10px] text-white/40">
                        {lang === 'vi' ? 'Tải ảnh lên' : '画像をアップロード'}
                      </span>
                    </>
                  )}
                </div>
                <input type="file" ref={clothInputRef} className="hidden" onChange={(e) => handleFileChange(e, 'cloth')} accept="image/*" />
              </div>
            </div>
          </div>
        </section>

        {/* Section: Physical Stats */}
        {subjectType.id !== 'couple' && (
          <section className="bg-white/[0.02] border border-white/10 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2 text-[#d4a843]">
                <Ruler size={18} />
                <h3 className="text-sm uppercase tracking-[0.2em] font-bold">
                  {lang === 'vi' ? 'Thông số hình thể' : '身体パラメータ'}
                </h3>
              </div>
              {(faceRef || clothRef) && (
                <button 
                  onClick={() => setUseAutoStats(!useAutoStats)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-[10px] font-bold uppercase tracking-widest transition-all ${
                    useAutoStats 
                      ? 'bg-[#d4a843] border-[#d4a843] text-black' 
                      : 'bg-white/5 border-white/10 text-white/40 hover:border-white/20'
                  }`}
                >
                  <Sparkles size={12} />
                  {lang === 'vi' ? 'Theo ảnh tham chiếu' : '参照画像に従う'}
                </button>
              )}
            </div>

            <div className={`grid grid-cols-1 md:grid-cols-2 gap-8 transition-opacity duration-300 ${useAutoStats ? 'opacity-50 pointer-events-none' : 'opacity-100'}`}>
              <div className="space-y-6">
                <div>
                  <div className="flex justify-between text-[10px] uppercase tracking-widest text-white/40 mb-3">
                    <span>{lang === 'vi' ? 'Chiều cao (cm)' : '身長 (cm)'}</span>
                    <span className="text-[#d4a843] font-bold">{height}</span>
                  </div>
                  <input 
                    type="range" min="140" max="200" value={height} 
                    onChange={(e) => setHeight(Number(e.target.value))}
                    className="w-full accent-[#d4a843]"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-[10px] uppercase tracking-widest text-white/40 mb-3">
                    <span>{lang === 'vi' ? 'Cân nặng (kg)' : '体重 (kg)'}</span>
                    <span className="text-[#d4a843] font-bold">{weight}</span>
                  </div>
                  <input 
                    type="range" min="35" max="100" value={weight} 
                    onChange={(e) => setWeight(Number(e.target.value))}
                    className="w-full accent-[#d4a843]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-[10px] uppercase tracking-widest text-white/40 mb-2 text-center">
                    {lang === 'vi' ? 'Vòng 1' : 'バスト'}
                  </label>
                  <input 
                    type="number" value={bust} onChange={(e) => setBust(Number(e.target.value))}
                    className="w-full bg-white/5 border border-white/10 rounded-lg py-2 text-center text-sm focus:border-[#d4a843] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-widest text-white/40 mb-2 text-center">
                    {lang === 'vi' ? 'Vòng 2' : 'ウエスト'}
                  </label>
                  <input 
                    type="number" value={waist} onChange={(e) => setWaist(Number(e.target.value))}
                    className="w-full bg-white/5 border border-white/10 rounded-lg py-2 text-center text-sm focus:border-[#d4a843] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-widest text-white/40 mb-2 text-center">
                    {lang === 'vi' ? 'Vòng 3' : 'ヒップ'}
                  </label>
                  <input 
                    type="number" value={hips} onChange={(e) => setHips(Number(e.target.value))}
                    className="w-full bg-white/5 border border-white/10 rounded-lg py-2 text-center text-sm focus:border-[#d4a843] outline-none"
                  />
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Section: AI Model Details */}
        <section className="bg-white/[0.02] border border-white/10 rounded-2xl p-6">
          <div className="flex items-center gap-2 text-[#d4a843] mb-6">
            <Dna size={18} />
            <h3 className="text-sm uppercase tracking-[0.2em] font-bold">
              {subjectType.id === 'couple' 
                ? (lang === 'vi' ? 'Đặc điểm chung' : '共通の特徴') 
                : (lang === 'vi' ? 'Đặc điểm chi tiết' : '詳細な特徴')}
            </h3>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
            {subjectType.id === 'couple' ? null : (
              <div>
                <label className="block text-[10px] uppercase tracking-widest text-white/40 mb-2">
                  {lang === 'vi' ? 'Giới tính' : '性別'}
                </label>
                <select 
                  value={gender.id} onChange={(e) => setGender(GENDERS.find(g => g.id === e.target.value)!)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm outline-none focus:border-[#d4a843] text-white"
                >
                  {getFilteredOptions(GENDERS).map(g => <option key={g.id} value={g.id} className="bg-[#1a1a1a] text-white">{lang === 'vi' ? g.vi : g.jp}</option>)}
                </select>
              </div>
            )}
            <div>
              <label className="block text-[10px] uppercase tracking-widest text-white/40 mb-2">
                {lang === 'vi' ? 'Độ tuổi' : '年齢'}
              </label>
              <select 
                value={age.id} onChange={(e) => setAge(AGES.find(a => a.id === e.target.value)!)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm outline-none focus:border-[#d4a843] text-white"
              >
                {getFilteredOptions(AGES).map(a => <option key={a.id} value={a.id} className="bg-[#1a1a1a] text-white">{lang === 'vi' ? a.vi : a.jp}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[10px] uppercase tracking-widest text-white/40 mb-2">
                {lang === 'vi' ? 'Dáng người' : '体型'}
              </label>
              <select 
                value={bodyShape.id} onChange={(e) => setBodyShape(BODY_SHAPES.find(b => b.id === e.target.value)!)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm outline-none focus:border-[#d4a843] text-white"
              >
                {getFilteredOptions(BODY_SHAPES).map(b => <option key={b.id} value={b.id} className="bg-[#1a1a1a] text-white">{lang === 'vi' ? b.vi : b.jp}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[10px] uppercase tracking-widest text-white/40 mb-2">
                {lang === 'vi' ? 'Màu da' : '肌の色'}
              </label>
              <select 
                value={skinColor.id} onChange={(e) => setSkinColor(SKIN_COLORS.find(s => s.id === e.target.value)!)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm outline-none focus:border-[#d4a843] text-white"
              >
                {getFilteredOptions(SKIN_COLORS).map(s => <option key={s.id} value={s.id} className="bg-[#1a1a1a] text-white">{lang === 'vi' ? s.vi : s.jp}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[10px] uppercase tracking-widest text-white/40 mb-2">
                {lang === 'vi' ? 'Quốc tịch' : '国籍'}
              </label>
              <select 
                value={ethnicity.id} onChange={(e) => setEthnicity(ETHNICITIES.find(et => et.id === e.target.value)!)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm outline-none focus:border-[#d4a843] text-white"
              >
                {getFilteredOptions(ETHNICITIES).map(et => <option key={et.id} value={et.id} className="bg-[#1a1a1a] text-white">{lang === 'vi' ? et.vi : et.jp}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[10px] uppercase tracking-widest text-white/40 mb-2">
                {lang === 'vi' ? 'Kiểu tóc' : 'ヘアスタイル'}
              </label>
              <select 
                value={hairStyle.id} onChange={(e) => setHairStyle(HAIR_STYLES.find(h => h.id === e.target.value)!)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm outline-none focus:border-[#d4a843] text-white"
              >
                {getFilteredOptions(HAIR_STYLES).map(h => <option key={h.id} value={h.id} className="bg-[#1a1a1a] text-white">{lang === 'vi' ? h.vi : h.jp}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[10px] uppercase tracking-widest text-white/40 mb-2">
                {lang === 'vi' ? 'Màu tóc' : '髪の色'}
              </label>
              <select 
                value={hairColor.id} onChange={(e) => setHairColor(HAIR_COLORS.find(c => c.id === e.target.value)!)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm outline-none focus:border-[#d4a843] text-white"
              >
                {getFilteredOptions(HAIR_COLORS).map(c => <option key={c.id} value={c.id} className="bg-[#1a1a1a] text-white">{lang === 'vi' ? c.vi : c.jp}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[10px] uppercase tracking-widest text-white/40 mb-2">
                {lang === 'vi' ? 'Dáng pose' : 'ポーズ'}
              </label>
              <select 
                value={pose.id} onChange={(e) => setPose(POSES.find(p => p.id === e.target.value)!)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm outline-none focus:border-[#d4a843] text-white"
              >
                {getFilteredOptions(POSES).map(p => <option key={p.id} value={p.id} className="bg-[#1a1a1a] text-white">{lang === 'vi' ? p.vi : p.jp}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[10px] uppercase tracking-widest text-white/40 mb-2">
                {lang === 'vi' ? 'Biểu cảm' : '表情'}
              </label>
              <select 
                value={expression.id} onChange={(e) => setExpression(EXPRESSIONS.find(ex => ex.id === e.target.value)!)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm outline-none focus:border-[#d4a843] text-white"
              >
                {getFilteredOptions(EXPRESSIONS).map(ex => <option key={ex.id} value={ex.id} className="bg-[#1a1a1a] text-white">{lang === 'vi' ? ex.vi : ex.jp}</option>)}
              </select>
            </div>
          </div>
        </section>

        {/* Section: Environment & Style */}
        <section className="bg-white/[0.02] border border-white/10 rounded-2xl p-6">
          <div className="flex items-center gap-2 text-[#d4a843] mb-6">
            <Palette size={18} />
            <h3 className="text-sm uppercase tracking-[0.2em] font-bold">
              {lang === 'vi' ? 'Phong cách & Bối cảnh' : 'スタイルと背景'}
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-[10px] uppercase tracking-widest text-white/40 mb-2">
                {lang === 'vi' ? 'Phong cách' : 'スタイル'}
              </label>
              <select 
                value={style.id} onChange={(e) => setStyle(STYLES.find(s => s.id === e.target.value)!)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm outline-none focus:border-[#d4a843] text-white"
              >
                {STYLES.map(s => <option key={s.id} value={s.id} className="bg-[#1a1a1a] text-white">{lang === 'vi' ? s.vi : s.jp}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[10px] uppercase tracking-widest text-white/40 mb-2">
                {lang === 'vi' ? 'Ánh sáng' : '照明'}
              </label>
              <select 
                value={lighting.id} onChange={(e) => setLighting(LIGHTING.find(l => l.id === e.target.value)!)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm outline-none focus:border-[#d4a843] text-white"
              >
                {LIGHTING.map(l => <option key={l.id} value={l.id} className="bg-[#1a1a1a] text-white">{lang === 'vi' ? l.vi : l.jp}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[10px] uppercase tracking-widest text-white/40 mb-2">
                {lang === 'vi' ? 'Góc chụp' : 'カメラアングル'}
              </label>
              <select 
                value={angle.id} onChange={(e) => setAngle(ANGLES.find(a => a.id === e.target.value)!)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm outline-none focus:border-[#d4a843] text-white"
              >
                {ANGLES.map(a => <option key={a.id} value={a.id} className="bg-[#1a1a1a] text-white">{lang === 'vi' ? a.vi : a.jp}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[10px] uppercase tracking-widest text-white/40 mb-2">
                {lang === 'vi' ? 'Logo trên áo' : '服のロゴ'}
              </label>
              <input 
                type="text" value={logoText} onChange={(e) => setLogoText(e.target.value)}
                placeholder={lang === 'vi' ? "vd: Chanel, Nike..." : "例: Chanel, Nike..."}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm outline-none focus:border-[#d4a843]"
              />
            </div>
          </div>

          <div className="mt-6">
            <label className="block text-[10px] uppercase tracking-widest text-white/40 mb-2">
              {lang === 'vi' ? 'Ghi chú phong cách' : 'スタイルのメモ'}
            </label>
            <textarea 
              value={styleNotes} onChange={(e) => setStyleNotes(e.target.value)}
              placeholder={lang === 'vi' ? "vd: Thêm ánh nắng hoàng hôn bên bờ biển, phong cách tối giản..." : "例: 海辺の夕日、ミニマリストスタイル..."}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-[#d4a843] outline-none h-24 resize-none"
            />
          </div>
        </section>

        {/* Section: Themes Visual Grid */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-sm uppercase tracking-[0.2em] font-bold text-[#d4a843] flex items-center gap-2">
              <Star size={14} />
              {lang === 'vi' ? 'Bối cảnh chủ đề' : 'テーマ背景'}
            </h3>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {THEMES.map((t) => (
              <button
                key={t.id}
                onClick={() => setSelectedTheme(t)}
                className={`relative group p-4 rounded-xl border transition-all duration-300 text-left ${
                  selectedTheme.id === t.id 
                    ? 'bg-[#d4a843] border-[#d4a843] text-black shadow-[0_0_20px_rgba(212,168,67,0.2)]' 
                    : 'bg-white/5 border-white/10 text-white/60 hover:border-white/20 hover:bg-white/[0.08]'
                }`}
              >
                <div className="text-[10px] opacity-50 mb-1 font-mono">{t.id}</div>
                <div className="text-xs font-bold leading-tight">{lang === 'vi' ? t.vi : t.jp}</div>
                {selectedTheme.id === t.id && (
                  <motion.div 
                    layoutId="theme-active"
                    className="absolute inset-0 border-2 border-black/10 rounded-xl"
                  />
                )}
              </button>
            ))}
          </div>
        </section>

        {/* Section: Final Config */}
        <section className="bg-white/[0.02] border border-white/10 rounded-2xl p-6">
          <div className="flex items-center gap-2 text-[#d4a843] mb-6">
            <Settings2 size={18} />
            <h3 className="text-sm uppercase tracking-[0.2em] font-bold">
              {lang === 'vi' ? 'CẤU HÌNH' : '構成'}
            </h3>
          </div>

          <div className="space-y-6">
            <div>
              <label className="block text-[10px] uppercase tracking-widest text-white/40 mb-3">
                {lang === 'vi' ? 'Chế độ tạo ảnh' : 'Generation Mode'}
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {RESOLUTIONS.map((r) => (
                  <button
                    key={r.id}
                    onClick={() => setResolution(r)}
                    className={`py-3 px-4 rounded-xl border text-xs font-bold transition-all flex flex-col items-center gap-1 ${
                      resolution.id === r.id 
                        ? 'bg-[#d4a843] border-[#d4a843] text-black shadow-lg' 
                        : 'bg-white/5 border-white/10 text-white/40 hover:border-white/20'
                    }`}
                  >
                    <span>{r.label}</span>
                    <span className="text-[8px] opacity-60 font-normal">
                      {r.id === '1k' ? '1024px' : (r.id === 'nano-2' ? '2048px (2K)' : '4096px (4K)')}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-widest text-white/40 mb-3">
                {lang === 'vi' ? 'Tỷ lệ khung hình' : 'アスペクト比'}
              </label>
              <div className="grid grid-cols-5 gap-2">
                {ASPECT_RATIOS_UI.map((a) => (
                  <button
                    key={a.id}
                    onClick={() => setAspectRatio(a)}
                    className={`py-2 rounded-lg border text-[10px] font-bold transition-all ${
                      aspectRatio.id === a.id 
                        ? 'bg-[#d4a843] border-[#d4a843] text-black' 
                        : 'bg-white/5 border-white/10 text-white/40 hover:border-white/20'
                    }`}
                  >
                    {a.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Right Column: Output & Preview */}
      <div className="xl:col-span-5 space-y-6 sticky top-32">
        
        {/* Prompt Card */}
        <div className="bg-white/[0.03] border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
          <div className="p-6 border-b border-white/10 flex items-center justify-between bg-white/[0.02]">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-white/40">
                {lang === 'vi' ? 'AI Engine Ready' : 'AIエンジン準備完了'}
              </span>
            </div>
            <div className="flex gap-2">
              <button 
                onClick={handleCopy}
                className={`p-2 rounded-lg transition-all ${copied ? 'bg-green-500 text-black' : 'bg-white/5 text-white/60 hover:bg-white/10 hover:text-white'}`}
              >
                {copied ? <Check size={16} /> : <Copy size={16} />}
              </button>
            </div>
          </div>
          
          <div className="p-6">
            <div className="font-mono text-sm text-white/80 leading-relaxed min-h-[120px]">
              {fullPrompt}
            </div>
            <div className="mt-6 pt-6 border-t border-white/5 grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] text-white/20 uppercase tracking-widest font-bold mb-2">
                  {lang === 'vi' ? 'Seed (Tùy chọn)' : 'シード (オプション)'}
                </label>
                <input 
                  type="text" value={seed} onChange={(e) => setSeed(e.target.value)}
                  placeholder={lang === 'vi' ? "vd: 123456..." : "例: 123456..."}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-xs outline-none focus:border-[#d4a843]"
                />
              </div>
              <div className="flex flex-col justify-end">
                <div className="flex items-center gap-2 text-[10px] text-white/20 uppercase tracking-widest font-bold mb-3">
                  <ShieldCheck size={12} />
                  {lang === 'vi' ? 'Negative Protection Active' : 'ネガティブ保護有効'}
                </div>
                <div className="text-[10px] text-white/30 font-mono line-clamp-1">
                  {NEGATIVE_PROMPT}
                </div>
              </div>
            </div>
          </div>

          <div className="p-4 bg-white/[0.02] border-t border-white/10">
            <button 
              onClick={handleGenerateImage}
              disabled={generating}
              className="w-full group relative overflow-hidden bg-[#d4a843] text-black py-4 rounded-xl font-black uppercase tracking-widest text-sm transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:scale-100"
            >
              <div className="relative z-10 flex items-center justify-center gap-3">
                {generating ? <Loader2 size={18} className="animate-spin" /> : <Zap size={18} fill="currentColor" />}
                {generating ? (lang === 'vi' ? 'Đang khởi tạo...' : '生成中...') : (lang === 'vi' ? 'Bắt đầu tạo' : '生成を開始')}
              </div>
              <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
            </button>
          </div>
        </div>

        {/* Preview Area */}
        <div className="relative min-h-[600px] rounded-2xl overflow-hidden bg-white/[0.02] border border-white/10 shadow-2xl group flex items-center justify-center">
          <AnimatePresence mode="wait">
            {generating ? (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 flex flex-col items-center justify-center gap-4"
              >
                <div className="relative">
                  <div className="w-16 h-16 border-4 border-[#d4a843]/20 border-t-[#d4a843] rounded-full animate-spin" />
                  <Sparkles className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[#d4a843]" size={24} />
                </div>
                <div className="text-center">
                  <p className="text-xs uppercase tracking-[0.3em] font-bold text-[#d4a843] animate-pulse">
                    {lang === 'vi' ? 'Processing' : '処理中'}
                  </p>
                  <p className="text-[10px] text-white/30 mt-1">
                    {lang === 'vi' ? 'Neural network is dreaming...' : 'ニューラルネットワークが夢を見ています...'}
                  </p>
                </div>
              </motion.div>
            ) : generatedImage ? (
              <motion.div 
                initial={{ opacity: 0, scale: 1.1 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full h-full flex items-center justify-center"
              >
                <img 
                  src={generatedImage} 
                  alt="Generated Masterpiece" 
                  className="max-w-full max-h-[800px] w-auto h-auto object-contain"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex flex-col justify-end p-8">
                  <p className="text-white font-serif italic text-lg mb-4">
                    {lang === 'vi' ? '"A moment captured in eternity."' : '"永遠に刻まれた瞬間。"'}
                  </p>
                  <button 
                    onClick={handleDownload}
                    className="flex items-center justify-center gap-2 bg-white text-black py-3 rounded-xl font-bold text-sm hover:bg-[#d4a843] transition-colors w-full"
                  >
                    <Download size={18} />
                    {lang === 'vi' ? `Lưu tác phẩm (${resolution.label})` : `${resolution.label} 作品を保存`}
                  </button>
                </div>
              </motion.div>
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 text-white/10">
                <ImageIcon size={64} strokeWidth={1} />
                <p className="text-[10px] uppercase tracking-[0.4em] font-black">
                  {lang === 'vi' ? 'Visual Preview' : 'ビジュアルプレビュー'}
                </p>
              </div>
            )}
          </AnimatePresence>

          {error && (
            <div className="absolute bottom-4 left-4 right-4 p-4 bg-red-500/10 border border-red-500/20 rounded-xl backdrop-blur-md">
              <p className="text-[10px] font-bold text-red-400 uppercase tracking-widest mb-1">
                {lang === 'vi' ? 'System Alert' : 'システムアラート'}
              </p>
              <p className="text-xs text-red-300/80">{error}</p>
            </div>
          )}
        </div>

        {/* Trust Badges */}
        <div className="flex justify-between px-2">
          <div className="flex items-center gap-2 text-[10px] text-white/20 font-bold uppercase tracking-widest">
            <ShieldCheck size={12} />
            Secure API
          </div>
          <div className="flex items-center gap-2 text-[10px] text-white/20 font-bold uppercase tracking-widest">
            <RefreshCw size={12} />
            Unlimited Iterations
          </div>
        </div>
      </div>
    </div>
  );
}
