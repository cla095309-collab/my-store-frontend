import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component,Input,SimpleChanges, OnDestroy } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { Order } from '../../models/order';
import { OrderService } from '../../services/order.service';
import { ProductService } from '../../services/product.service';
import { Product } from '../../models/product';

@Component({
  selector: 'app-order-form',
  imports: [CommonModule, FormsModule],
  templateUrl: './order-form.html',
  styleUrl: './order-form.css',
})
export class OrderForm implements OnDestroy {

 @Input() product!: Product;
@Input() selectedSize = '';
@Input() selectedColor = '';
@Input() selectedQuantity = 1;
  isSubmitting = false;
orderSuccess = false;
  order: Order = this.createEmptyOrder();
  selectedCity = '';
  selectedMunicipality = '';
  products: Product[] = [];
  // City to Municipalities mapping
  cityMunicipalities: {
  [key: string]: (string | { value: string; label: string })[]
} = {
  'Adrar': [
    { value: 'Adrar', label: 'أدرار' },
    { value: 'Tamest', label: 'تامست' },
    { value: 'Charouine', label: 'شروين' },
    { value: 'Reggane', label: 'رقان' },
    { value: 'In Zghmir', label: 'إن زغمير' },
    { value: 'Tit', label: 'تيط' },
    { value: 'Fenoughil', label: 'فنوغيل' },
    { value: 'Zaouiet Kounta', label: 'زاوية كنتة' },
    { value: 'Aoulef', label: 'أولف' },
    { value: 'Tamentit', label: 'تمقطن' },
    { value: 'Tamanrasset', label: 'تمنراست' },
    { value: 'Timimoun', label: 'تيميمون' },
    { value: 'Tsabit', label: 'السبع' },
    { value: 'Ouled Ahmed Timmi', label: 'أولاد أحمد تيمي' }
  ],
  'Chlef': [
    { value: 'Chlef', label: 'الشلف' },
    { value: 'Tenes', label: 'تنس' },
    { value: 'El Karimia', label: 'الكريمية' },
    { value: 'Tadjena', label: 'تاجنة' },
    { value: 'Oued Fodda', label: 'وادي الفضة' },
    { value: 'Oued Sly', label: 'وادي سلي' },
    { value: 'Boukadir', label: 'بوقادير' },
    { value: 'Beni Haoua', label: 'بني حواء' },
    { value: 'Ouled Fares', label: 'أولاد فارس' },
    { value: 'Sendjas', label: 'سنجاس' },
    { value: 'Zeboudja', label: 'زبوجة' },
    { value: 'Abou El Hassan', label: 'أبو الحسن' },
    { value: 'El Marsa', label: 'المرسى' },
    { value: 'Harchoun', label: 'حرشون' },
    { value: 'Ouled Ben Abdelkader', label: 'أولاد بن عبد القادر' },
    { value: 'Sidi Akkacha', label: 'سيدي عكاشة' },
    { value: 'Talassa', label: 'تلعصة' },
    { value: 'Taougrit', label: 'تاوقريت' },
    { value: 'Sidi Abderrahmane', label: 'سيدي عبد الرحمن' }
  ],
  'Laghouat': [
    { value: 'Laghouat', label: 'الأغواط' },
    { value: 'Aflou', label: 'آفلو' },
    { value: 'Ksar El Hirane', label: 'قصر الحيران' },
    { value: 'Hassi R\'Mel', label: 'حاسي الرمل' },
    { value: 'Brida', label: 'بريدة' },
    { value: 'El Ghicha', label: 'الغيشة' },
    { value: 'Hadj Mechri', label: 'الحاج مشري' },
    { value: 'Oued Morra', label: 'وادي مرة' },
    { value: 'Gueltat Sidi Saad', label: 'قلتة سيدي سعد' },
    { value: 'Ain Madhi', label: 'عين ماضي' },
    { value: 'Tadjmout', label: 'تاجموت' },
    { value: 'Sidi Makhlouf', label: 'سيدي مخلوف' },
    { value: 'Sebgag', label: 'سبقاق' },
    { value: 'Sidi Bouzid', label: 'سيدي بوزيد' },
    { value: 'El Assafia', label: 'العسافية' }
  ],
  'Oum El Bouaghi': [
    { value: 'Oum El Bouaghi', label: 'أم البواقي' },
    { value: 'Ain Beida', label: 'عين البيضاء' },
    { value: 'Ain M\'lila', label: 'عين مليلة' },
    { value: 'Ain Fakroun', label: 'عين فكرون' },
    { value: 'Ksar Sbahi', label: 'قصر صباحي' },
    { value: 'Fkirina', label: 'فكرينة' },
    { value: 'Souk Naamane', label: 'سوق نعمان' },
    { value: 'Ain Babouche', label: 'عين بابوش' },
    { value: 'Ain Kercha', label: 'عين كرشة' },
    { value: 'Berriche', label: 'بريش' },
    { value: 'El Belala', label: 'البلالة' },
    { value: 'El Amiria', label: 'العامرية' },
    { value: 'Hanchir Toumghani', label: 'حنشير تومغاني' },
    { value: 'Meskiana', label: 'مسكيانة' },
    { value: 'Sigus', label: 'سيقوس' }
  ],
  'Batna': [
    { value: 'Batna', label: 'باتنة' },
    { value: 'Arris', label: 'أريس' },
    { value: 'Barika', label: 'بريكة' },
    { value: 'Merouana', label: 'مروانة' },
    { value: 'Ain Touta', label: 'عين التوتة' },
    { value: 'N\'gaous', label: 'نقاوس' },
    { value: 'Timgad', label: 'تيمقاد' },
    { value: 'Ksar Bellezma', label: 'قصر بلزمة' },
    { value: 'Tazoult', label: 'تازولت' },
    { value: 'Seggana', label: 'سقانة' },
    { value: 'Seriana', label: 'سريانة' },
    { value: 'Bouzina', label: 'بوزينة' },
    { value: 'T\'kout', label: 'تكوت' },
    { value: 'Menaa', label: 'منعة' },
    { value: 'El Madher', label: 'المعذر' },
    { value: 'Oued Chaaba', label: 'وادي الشعبة' },
    { value: 'Chemora', label: 'شمرة' },
    { value: 'Fesdis', label: 'فسديس' },
    { value: 'Ichemoul', label: 'إشمول' }
  ],
  'Béjaïa': [
    { value: 'Béjaïa', label: 'بجاية' },
    { value: 'Akbou', label: 'أقبو' },
    { value: 'Amizour', label: 'أميزور' },
    { value: 'El Kseur', label: 'القصر' },
    { value: 'Sidi Aich', label: 'سيدي عيش' },
    { value: 'Tazmalt', label: 'تازمالت' },
    { value: 'Barbacha', label: 'بربشة' },
    { value: 'Kherrata', label: 'خراطة' },
    { value: 'Adekar', label: 'أدكار' },
    { value: 'Aokas', label: 'أوقاس' },
    { value: 'Tichy', label: 'تيشي' },
    { value: 'Souk El Tenine', label: 'سوق الاثنين' },
    { value: 'Beni Maouche', label: 'بني معوش' },
    { value: 'Ighil Ali', label: 'إغيل علي' },
    { value: 'Ouzellaguen', label: 'أوزلاقن' },
    { value: 'Chemini', label: 'شميني' },
    { value: 'Seddouk', label: 'صدوق' },
    { value: 'Timezrit', label: 'تيمزريت' }
  ],
  'Biskra': [
    { value: 'Biskra', label: 'بسكرة' },
    { value: 'Tolga', label: 'طولقة' },
    { value: 'Sidi Okba', label: 'سيدي عقبة' },
    { value: 'El Kantara', label: 'القنطرة' },
    { value: 'Ourlal', label: 'أورلال' },
    { value: 'M\'chouneche', label: 'مشونش' },
    { value: 'El Ghrous', label: 'الغروس' },
    { value: 'Doucen', label: 'الدوسن' },
    { value: 'Zeribet El Oued', label: 'زريبة الوادي' },
    { value: 'Lioua', label: 'ليوا' },
    { value: 'El Outaya', label: 'الوطاية' },
    { value: 'Ain Naga', label: 'عين الناقة' },
    { value: 'El Haouch', label: 'الحوش' },
    { value: 'Chetma', label: 'شتمة' }
  ],
  'Bechar': [
    { value: 'Béchar', label: 'بشار' },
    { value: 'Kenadsa', label: 'كنادسة' },
    { value: 'Abadla', label: 'العبادلة' },
    { value: 'Taghit', label: 'تاغيت' },
    { value: 'Igli', label: 'إقلي' },
    { value: 'Beni Ounif', label: 'بني ونيف' },
    { value: 'Tabelbala', label: 'تبلبالة' },
    { value: 'Meridja', label: 'مريجة' },
    { value: 'Lahmar', label: 'لحمر' },
    { value: 'El Ouata', label: 'الواتة' },
    { value: 'Boukais', label: 'بوكايس' },
    { value: 'Mechraa Houari Boumediene', label: 'مشرع هواري بومدين' }
  ],
  'Blida': [
    { value: 'Blida', label: 'البليدة' },
    { value: 'Boufarik', label: 'بوفاريك' },
    { value: 'Bougara', label: 'بوقرة' },
    { value: 'Oued El Alleug', label: 'وادي العلايق' },
    { value: 'Mouzaia', label: 'موزاية' },
    { value: 'Meftah', label: 'مفتاح' },
    { value: 'El Affroun', label: 'العفرون' },
    { value: 'Chiffa', label: 'الشفة' },
    { value: 'Soumaa', label: 'الصومعة' },
    { value: 'Beni Mered', label: 'بني مراد' },
    { value: 'Beni Tamou', label: 'بني تامو' },
    { value: 'Bougara', label: 'بوقرة' },
    { value: 'Ouled Yaich', label: 'أولاد يعيش' },
    { value: 'Larbaa', label: 'الأربعاء' },
    { value: 'Hammam Melouane', label: 'حمام ملوان' }
  ],
  'Bouira': [
    { value: 'Bouira', label: 'البويرة' },
    { value: 'Lakhdaria', label: 'الأخضرية' },
    { value: 'Sour El Ghozlane', label: 'سور الغزلان' },
    { value: 'Ain Bessem', label: 'عين بسام' },
    { value: 'Haizer', label: 'حيزر' },
    { value: 'Bechloul', label: 'بشلول' },
    { value: 'El Hachimia', label: 'الحاشمية' },
    { value: 'M\'chedallah', label: 'مشدالة' },
    { value: 'Kadiria', label: 'قادرية' },
    { value: 'Bordj Okhriss', label: 'برج أوخريص' },
    { value: 'Djebahia', label: 'جباحية' },
    { value: 'Ain Laloui', label: 'عين العلوي' },
    { value: 'El Asnam', label: 'الأصنام' },
    { value: 'Raouraoua', label: 'روراوة' }
  ],
  'Tamanrasset': [
    { value: 'Tamanrasset', label: 'تمنراست' },
    { value: 'In Salah', label: 'عين صالح' },
    { value: 'In Guezzam', label: 'عين قزام' },
    { value: 'Abalessa', label: 'أباليسا' },
    { value: 'Idles', label: 'إدلس' },
    { value: 'Tazrouk', label: 'تازروك' },
    { value: 'In Amguel', label: 'عين أمقل' },
    { value: 'Tin Zaouatine', label: 'تين زواتين' },
    { value: 'Foggaret Ezzoua', label: 'فقارة الزوى' },
    { value: 'Tit', label: 'تيط' },
    { value: 'Ain Guezzam', label: 'عين قزام' }
  ],
  'Tebessa': [
    { value: 'Tébessa', label: 'تبسة' },
    { value: 'Bir El Ater', label: 'بير العاتر' },
    { value: 'Cheria', label: 'الشريعة' },
    { value: 'El Ouenza', label: 'الونزة' },
    { value: 'El Aouinet', label: 'العوينات' },
    { value: 'El Ma Labiodh', label: 'الماء الأبيض' },
    { value: 'Negrine', label: 'نقرين' },
    { value: 'Morsott', label: 'مرسط' },
    { value: 'El Kouif', label: 'الكويف' },
    { value: 'El Ogla', label: 'العقلة' },
    { value: 'Bekkaria', label: 'بكارية' },
    { value: 'Boukhadra', label: 'بوخضرة' },
    { value: 'El Meridj', label: 'المريج' },
    { value: 'Ouenza', label: 'الونزة' },
    { value: 'Ferkane', label: 'فركان' }
  ],
  'Tlemcen': [
    { value: 'Tlemcen', label: 'تلمسان' },
    { value: 'Maghnia', label: 'مغنية' },
    { value: 'Remchi', label: 'الرمشي' },
    { value: 'Ghazaouet', label: 'الغزوات' },
    { value: 'Nedroma', label: 'ندروما' },
    { value: 'Hennaya', label: 'حناية' },
    { value: 'Sebdou', label: 'سبدو' },
    { value: 'Beni Mester', label: 'بني مستار' },
    { value: 'El Fehoul', label: 'الفحول' },
    { value: 'Ain Tellout', label: 'عين تالوت' },
    { value: 'Beni Snous', label: 'بني سنوس' },
    { value: 'Chetouane', label: 'شتوان' },
    { value: 'Mansourah', label: 'منصورة' },
    { value: 'Sidi Abdelli', label: 'سيدي عبدلي' },
    { value: 'Sidi Djillali', label: 'سيدي جيلالي' },
    { value: 'Souani', label: 'سواني' },
    { value: 'Bab El Assa', label: 'باب العسة' }
  ],
  'Tiaret': [
    { value: 'Tiaret', label: 'تيارت' },
    { value: 'Sougueur', label: 'سوقر' },
    { value: 'Frenda', label: 'فرندة' },
    { value: 'Mahdia', label: 'مهدية' },
    { value: 'Ksar Chellala', label: 'قصر الشلالة' },
    { value: 'Ain Deheb', label: 'عين الذهب' },
    { value: 'Medrissa', label: 'مدريسة' },
    { value: 'Ain Kermes', label: 'عين كرمس' },
    { value: 'Rahouia', label: 'رحوية' },
    { value: 'Meghila', label: 'مغيلة' },
    { value: 'Dahmouni', label: 'دحموني' },
    { value: 'Sidi Hosni', label: 'سيدي حسني' },
    { value: 'Tagdemt', label: 'تاقدمت' },
    { value: 'Zmalet El Emir Abdelkader', label: 'زمالة الأمير عبد القادر' }
  ],
  'Tizi Ouzou': [
    { value: 'Tizi Ouzou', label: 'تيزي وزو' },
    { value: 'Azazga', label: 'عزازقة' },
    { value: 'Draa Ben Khedda', label: 'ذراع بن خدة' },
    { value: 'Boghni', label: 'بوغني' },
    { value: 'Bouzeguene', label: 'بوزقن' },
    { value: 'Ain El Hammam', label: 'عين الحمام' },
    { value: 'Larbaa Nath Irathen', label: 'الأربعاء ناث إيراثن' },
    { value: 'Tigzirt', label: 'تيقزيرت' },
    { value: 'Azeffoun', label: 'أزفون' },
    { value: 'Ouacif', label: 'واسيف' },
    { value: 'Ait Yahia', label: 'آيت يحيى' },
    { value: 'Ait Oumalou', label: 'آيت أومالو' },
    { value: 'Beni Douala', label: 'بني دوالة' },
    { value: 'Beni Yenni', label: 'بني يني' },
    { value: 'Mekla', label: 'مقلع' },
    { value: 'Tizi Rached', label: 'تيزي راشد' }
  ],
  'Alger': [
    { value: 'Sidi Mhamed', label: 'سيدي امحمد' },
    { value: 'Bab El Oued', label: 'باب الوادي' },
    { value: 'El Harrach', label: 'الحراش' },
    { value: 'Kouba', label: 'القبة' },
    { value: 'Hydra', label: 'حيدرة' },
    { value: 'Bouzareah', label: 'بوزريعة' },
    { value: 'Bir Mourad Rais', label: 'بئر مراد رايس' },
    { value: 'El Biar', label: 'الأبيار' },
    { value: 'Birkhadem', label: 'بئر خادم' },
    { value: 'Dar El Beida', label: 'الدار البيضاء' },
    { value: 'Rouiba', label: 'الرويبة' },
    { value: 'Reghaia', label: 'رغاية' },
    { value: 'Baba Hassen', label: 'بابا حسن' },
    { value: 'Cheraga', label: 'الشراقة' },
    { value: 'Draria', label: 'درارية' },
    { value: 'Dely Ibrahim', label: 'دالي إبراهيم' },
    { value: 'Zeralda', label: 'زرالدة' },
    { value: 'Staoueli', label: 'سطاوالي' },
    { value: 'Ain Taya', label: 'عين طاية' },
    { value: 'Hussein Dey', label: 'حسين داي' },
    { value: 'Bologhine', label: 'بولوغين' }
  ],
  'Djelfa': [
    { value: 'Djelfa', label: 'الجلفة' },
    { value: 'Hassi Bahbah', label: 'حاسي بحبح' },
    { value: 'Ain Oussera', label: 'عين وسارة' },
    { value: 'Messaad', label: 'مسعد' },
    { value: 'El Idrissia', label: 'الإدريسية' },
    { value: 'Dar Chioukh', label: 'دار الشيوخ' },
    { value: 'Charef', label: 'الشارف' },
    { value: 'Faidh El Botma', label: 'فيض البطمة' },
    { value: 'Birine', label: 'بيرين' },
    { value: 'Zaccar', label: 'زكار' },
    { value: 'Sidi Ladjel', label: 'سيدي لعجل' },
    { value: 'Ain El Ibel', label: 'عين الإبل' },
    { value: 'Moudjebara', label: 'مجبارة' },
    { value: 'Hassi El Euch', label: 'حاسي العش' }
  ],
  'Jijel': [
    { value: 'Jijel', label: 'جيجل' },
    { value: 'El Milia', label: 'الميلية' },
    { value: 'Taher', label: 'الطاهير' },
    { value: 'Djimla', label: 'جيملة' },
    { value: 'Chekfa', label: 'الشقفة' },
    { value: 'Sidi Maarouf', label: 'سيدي معروف' },
    { value: 'Kheiri Oued Adjoul', label: 'خيري وادي عجول' },
    { value: 'Ziama Mansouriah', label: 'زيامة منصورية' },
    { value: 'El Aouana', label: 'العوانة' },
    { value: 'Selma Benziada', label: 'سلمى بن زيادة' },
    { value: 'Boudriaa Ben Yadjis', label: 'بودريعة بن ياجيس' },
    { value: 'Texenna', label: 'تيكسنة' },
    { value: 'Ghebala', label: 'غبالة' },
    { value: 'Settara', label: 'سطارة' }
  ],
  'Setif': [
    { value: 'Sétif', label: 'سطيف' },
    { value: 'El Eulma', label: 'العلمة' },
    { value: 'Ain Oulmene', label: 'عين ولمان' },
    { value: 'Ain Azel', label: 'عين أزال' },
    { value: 'Bougaa', label: 'بوقاعة' },
    { value: 'Beni Ourtilane', label: 'بني ورتيلان' },
    { value: 'Bouandas', label: 'بوعنداس' },
    { value: 'Bazer Sakhra', label: 'بازر سكرة' },
    { value: 'Hammam Sokhna', label: 'حمام السخنة' },
    { value: 'Hammam Guergour', label: 'حمام قرقور' },
    { value: 'Salah Bey', label: 'صالح باي' },
    { value: 'Guidjel', label: 'قجال' },
    { value: 'Ain Arnat', label: 'عين أرنات' },
    { value: 'Ain Abessa', label: 'عين عباسة' },
    { value: 'Ain El Kebira', label: 'عين الكبيرة' }
  ],
  'Saida': [
    { value: 'Saida', label: 'سعيدة' },
    { value: 'Ain El Hadjar', label: 'عين الحجر' },
    { value: 'Youb', label: 'يوب' },
    { value: 'Sidi Boubekeur', label: 'سيدي بوبكر' },
    { value: 'Ouled Khaled', label: 'أولاد خالد' },
    { value: 'Sidi Amar', label: 'سيدي عمار' },
    { value: 'Hounet', label: 'حونت' },
    { value: 'Doui Thabet', label: 'دوي ثابت' },
    { value: 'Sidi Ahmed', label: 'سيدي أحمد' },
    { value: 'Tircine', label: 'تيرسين' }
  ],
  'Skikda': [
    { value: 'Skikda', label: 'سكيكدة' },
    { value: 'El Harrouch', label: 'الحروش' },
    { value: 'Azzaba', label: 'عزابة' },
    { value: 'Collo', label: 'القل' },
    { value: 'Tamalous', label: 'تمالوس' },
    { value: 'Ramdane Djamel', label: 'رمضان جمال' },
    { value: 'Ben Azzouz', label: 'بن عزوز' },
    { value: 'Ain Kechra', label: 'عين كشرة' },
    { value: 'Ouled Attia', label: 'أولاد عطية' },
    { value: 'Zitouna', label: 'الزيتونة' },
    { value: 'Filfila', label: 'فلفلة' },
    { value: 'Beni Zid', label: 'بني زيد' },
    { value: 'Kerkera', label: 'كركرة' },
    { value: 'Es Sebt', label: 'السبت' },
    { value: 'Oum Toub', label: 'أم الطوب' },
    { value: 'Sidi Mezghiche', label: 'سيدي مزغيش' }
  ],
  'Sidi Bel Abbes': [
    { value: 'Sidi Bel Abbès', label: 'سيدي بلعباس' },
    { value: 'Telagh', label: 'تلاغ' },
    { value: 'Sfisef', label: 'صفيصيف' },
    { value: 'Ben Badis', label: 'بن باديس' },
    { value: 'Tessala', label: 'تسالة' },
    { value: 'Mostefa Ben Brahim', label: 'مصطفى بن ابراهيم' },
    { value: 'Ain El Berd', label: 'عين البرد' },
    { value: 'Sidi Ali Boussidi', label: 'سيدي علي بوسيدي' },
    { value: 'Moulay Slissen', label: 'مولاي سليسن' },
    { value: 'Sidi Lahcene', label: 'سيدي لحسن' },
    { value: 'Marhoum', label: 'مرحوم' },
    { value: 'Tenira', label: 'تنيرة' },
    { value: 'Hassi Zahana', label: 'حاسي زهانة' },
    { value: 'Redjem Demouche', label: 'رجم دموش' },
    { value: 'Tabia', label: 'تابية' },
    { value: 'Sehala Thaoura', label: 'سحالة ثاورة' },
    { value: 'Tilmouni', label: 'تيلموني' }
  ],
  'Annaba': [
    { value: 'Annaba', label: 'عنابة' },
    { value: 'El Bouni', label: 'البوني' },
    { value: 'El Hadjar', label: 'الحجار' },
    { value: 'Sidi Amar', label: 'سيدي عمار' },
    { value: 'Berrahal', label: 'برحال' },
    { value: 'Chetaibi', label: 'شطايبي' },
    { value: 'Ain Berda', label: 'عين الباردة' },
    { value: 'Seraidi', label: 'سرايدي' },
    { value: 'Oued El Aneb', label: 'وادي العنب' },
    { value: 'Treat', label: 'تريت' },
    { value: 'Sidi Salem', label: 'سيدي سالم' },
    { value: 'Sidi Brahim', label: 'سيدي ابراهيم' },
    { value: 'Eulma', label: 'العلمة' },
    { value: 'Bouchetata', label: 'بوشطاطة' }
  ],
  'Guelma': [
    { value: 'Guelma', label: 'قالمة' },
    { value: 'Bouchegouf', label: 'بوشقوف' },
    { value: 'Hammam Debagh', label: 'حمام دباغ' },
    { value: 'Hammam N\'Bails', label: 'حمام النبائل' },
    { value: 'Ain Hessainia', label: 'عين حسانية' },
    { value: 'Boumahra Ahmed', label: 'بومهرة أحمد' },
    { value: 'Oued Zenati', label: 'وادي الزناتي' },
    { value: 'Belkheir', label: 'بلخير' },
    { value: 'Tamlouka', label: 'تاملوكة' },
    { value: 'Hammam Ouled Ali', label: 'حمام أولاد علي' },
    { value: 'Khezara', label: 'خزارة' },
    { value: 'Nechmaya', label: 'نشماية' },
    { value: 'Guelaat Bou Sbaa', label: 'قلاع بوسبع' }
  ],
  'Constantine': [
    { value: 'Constantine', label: 'قسنطينة' },
    { value: 'El Khroub', label: 'الخروب' },
    { value: 'Hamma Bouziane', label: 'حامة بوزيان' },
    { value: 'Ain Smara', label: 'عين سمارة' },
    { value: 'Didouche Mourad', label: 'ديدوش مراد' },
    { value: 'Zighoud Youcef', label: 'زيغود يوسف' },
    { value: 'Ibn Ziad', label: 'ابن زياد' },
    { value: 'Ouled Rahmoun', label: 'أولاد رحمون' },
    { value: 'Beni Hamiden', label: 'بني حميدان' },
    { value: 'Mansourah', label: 'منصورة' },
    { value: 'Ain Abid', label: 'عين عبيد' }
  ],
  'Medea': [
    { value: 'Médéa', label: 'المدية' },
    { value: 'Berrouaghia', label: 'البرواقية' },
    { value: 'Ksar El Boukhari', label: 'قصر البخاري' },
    { value: 'Souaghi', label: 'سواغي' },
    { value: 'Ain Boucif', label: 'عين بوسيف' },
    { value: 'Ouzera', label: 'وزرة' },
    { value: 'Beni Slimane', label: 'بني سليمان' },
    { value: 'El Omaria', label: 'العمارية' },
    { value: 'Seghouane', label: 'سغوان' },
    { value: 'Tamesguida', label: 'تامسقيدة' },
    { value: 'Tablat', label: 'تابلاط' },
    { value: 'Djouab', label: 'جواب' },
    { value: 'Chahbounia', label: 'الشهبونية' }
  ],
  'Mostaganem': [
    { value: 'Mostaganem', label: 'مستغانم' },
    { value: 'Ain Tedles', label: 'عين تادلس' },
    { value: 'Bouguirat', label: 'بوقيراط' },
    { value: 'Sidi Ali', label: 'سيدي علي' },
    { value: 'Sidi Lakhdar', label: 'سيدي لخضر' },
    { value: 'Hassi Mameche', label: 'حاسي ماماش' },
    { value: 'Ain Nouissy', label: 'عين نويسي' },
    { value: 'Khadra', label: 'خضراء' },
    { value: 'Fornaka', label: 'فرناقة' },
    { value: 'Mazagran', label: 'مازغران' },
    { value: 'Stidia', label: 'ستيدية' },
    { value: 'Tazgait', label: 'تزقايت' }
  ],
  'M\'Sila': [
    { value: 'M\'Sila', label: 'المسيلة' },
    { value: 'Bou Saada', label: 'بوسعادة' },
    { value: 'Hammam Dhalaa', label: 'حمام الضلعة' },
    { value: 'Ain El Hadjel', label: 'عين الحجل' },
    { value: 'Sidi Aissa', label: 'سيدي عيسى' },
    { value: 'Magra', label: 'مقرة' },
    { value: 'Bousaada', label: 'بوسعادة' },
    { value: 'Ouled Derradj', label: 'أولاد دراج' },
    { value: 'Chellal', label: 'شلال' },
    { value: 'El Hamel', label: 'الهامل' },
    { value: 'Maarif', label: 'معاريف' },
    { value: 'Menaa', label: 'منعة' },
    { value: 'Djebel Messaad', label: 'جبل مسعد' }
  ],
  'Mascara': [
    { value: 'Mascara', label: 'معسكر' },
    { value: 'Sig', label: 'سيق' },
    { value: 'Ghriss', label: 'غريس' },
    { value: 'Tighennif', label: 'تيغنيف' },
    { value: 'Oued Taria', label: 'وادي التاغية' },
    { value: 'Bou Hanifia', label: 'بوحنيفية' },
    { value: 'Mohammedia', label: 'المحمدية' },
    { value: 'Ain Fekan', label: 'عين فكان' },
    { value: 'El Bordj', label: 'البرج' },
    { value: 'El Gaada', label: 'القعدة' },
    { value: 'Zahana', label: 'زهانة' },
    { value: 'Ferraguig', label: 'فرقيق' },
    { value: 'Sidi Kada', label: 'سيدي قادة' },
    { value: 'El Keurt', label: 'القرط' }
  ],
  'Ouargla': [
    { value: 'Ouargla', label: 'ورقلة' },
    { value: 'Hassi Messaoud', label: 'حاسي مسعود' },
    { value: 'Rouissat', label: 'الرويسات' },
    { value: 'N\'goussa', label: 'انقوسة' },
    { value: 'Sidi Khouiled', label: 'سيدي خويلد' },
    { value: 'El Borma', label: 'البرمة' },
    { value: 'El Hadjira', label: 'الحجيرة' },
    { value: 'Megarine', label: 'مقارين' },
    { value: 'Taibet', label: 'الطيبات' },
    { value: 'Temacine', label: 'تماسين' },
    { value: 'El Allia', label: 'العالية' },
    { value: 'Benaceur', label: 'بن ناصر' }
  ],
  'Oran': [
    { value: 'Oran', label: 'وهران' },
    { value: 'Bir El Djir', label: 'بئر الجير' },
    { value: 'Es Senia', label: 'السانيا' },
    { value: 'Arzew', label: 'أرزيو' },
    { value: 'Mers El Kebir', label: 'المرسى الكبير' },
    { value: 'Ain El Turk', label: 'عين الترك' },
    { value: 'Bethioua', label: 'بطيوة' },
    { value: 'Oued Tlelat', label: 'وادي تليلات' },
    { value: 'Gdyel', label: 'قديل' },
    { value: 'Misserghin', label: 'مسرغين' },
    { value: 'Bousfer', label: 'بوسفر' },
    { value: 'Hassi Bounif', label: 'حاسي بونيف' },
    { value: 'Hassi Ben Okba', label: 'حاسي بن عقبة' },
    { value: 'Boutlelis', label: 'بوتليليس' },
    { value: 'El Kerma', label: 'الكرمة' }
  ],
  'El Bayadh': [
    { value: 'El Bayadh', label: 'البيض' },
    { value: 'Boualem', label: 'بوعلام' },
    { value: 'Brezina', label: 'بريزينة' },
    { value: 'Rogassa', label: 'روقاصة' },
    { value: 'El Abiodh Sidi Cheikh', label: 'الأبيض سيدي الشيخ' },
    { value: 'El Kheiter', label: 'الخيثر' },
    { value: 'Boussemghoun', label: 'بوسمغون' },
    { value: 'Stitten', label: 'ستيتن' },
    { value: 'Kef El Ahmar', label: 'كاف الأحمر' },
    { value: 'El Mehara', label: 'المحرة' },
    { value: 'Chellala', label: 'شلالة' },
    { value: 'Arbaouat', label: 'عرباوة' },
    { value: 'Sidi Ameur', label: 'سيدي عامر' },
    { value: 'Sidi Tifour', label: 'سيدي تيفور' }
  ],
  'Illizi': [
    { value: 'Illizi', label: 'إليزي' },
    { value: 'Djanet', label: 'جانت' },
    { value: 'In Amenas', label: 'عين أمناس' },
    { value: 'Bordj El Houasse', label: 'برج الحواس' },
    { value: 'Debdeb', label: 'دبداب' },
    { value: 'In Salah', label: 'عين صالح' },
    { value: 'In Guezzam', label: 'عين قزام' },
    { value: 'Ain El Bordj', label: 'عين البرج' },
    { value: 'Tarat', label: 'طارات' },
    { value: 'Iherir', label: 'إيهيرير' }
  ],
  'Bordj Bou Arreridj': [
    { value: 'Bordj Bou Arreridj', label: 'برج بوعريريج' },
    { value: 'Bordj Ghedir', label: 'برج الغدير' },
    { value: 'Ras El Oued', label: 'رأس الوادي' },
    { value: 'Mansoura', label: 'منصورة' },
    { value: 'Medjana', label: 'مجانة' },
    { value: 'Teniet En Nasr', label: 'ثنية النصر' },
    { value: 'El Ach', label: 'العش' },
    { value: 'Ain Taghrout', label: 'عين تاغروت' },
    { value: 'Bir Kasdali', label: 'بئر قاصدلي' },
    { value: 'El Mhir', label: 'المهير' },
    { value: 'Sidi Embarek', label: 'سيدي امبارك' },
    { value: 'Hasnaoua', label: 'حسناوة' },
    { value: 'Tixter', label: 'تيكستار' },
    { value: 'Khelil', label: 'خليل' }
  ],
  'Boumerdes': [
    { value: 'Boumerdès', label: 'بومرداس' },
    { value: 'Boudouaou', label: 'بودواو' },
    { value: 'Thenia', label: 'الثنية' },
    { value: 'Dellys', label: 'دلس' },
    { value: 'Naciria', label: 'الناصرية' },
    { value: 'Khemis El Khechna', label: 'خميس الخشنة' },
    { value: 'Isser', label: 'إيسر' },
    { value: 'Zemmouri', label: 'زموري' },
    { value: 'Baghlia', label: 'بغلية' },
    { value: 'Bordj Menaiel', label: 'برج منايل' },
    { value: 'Chabet El Ameur', label: 'شابة العامر' },
    { value: 'Ouled Moussa', label: 'أولاد موسى' },
    { value: 'Si Mustapha', label: 'سي مصطفى' },
    { value: 'Tidjelabine', label: 'تيجلابين' },
    { value: 'Corso', label: 'قورصو' }
  ],
  'El Tarf': [
    { value: 'El Tarf', label: 'الطارف' },
    { value: 'El Kala', label: 'القالة' },
    { value: 'Ben M\'hidi', label: 'بن مهيدي' },
    { value: 'Bouteldja', label: 'بوثلجة' },
    { value: 'Drean', label: 'الذرعان' },
    { value: 'Besbes', label: 'البسباس' },
    { value: 'Bouhadjar', label: 'بوحجار' },
    { value: 'Asfour', label: 'عصفور' },
    { value: 'Zerizer', label: 'الزريزر' },
    { value: 'Chebaita Mokhtar', label: 'الشبايط مختار' },
    { value: 'Hammam Beni Salah', label: 'حمام بني صالح' },
    { value: 'Lac des Oiseaux', label: 'بحيرة الطيور' },
    { value: 'Souarekh', label: 'السوارخ' }
  ],
  'Tindouf': [
    { value: 'Tindouf', label: 'تندوف' },
    { value: 'Oum El Assel', label: 'أم العسل' },
    { value: 'Beni Abbes', label: 'بني عباس' },
    { value: 'Gara Djebilet', label: 'قارة جبيلات' },
    { value: 'Tindouf Centre', label: 'تندوف المركز' }
  ],
  'Tissemsilt': [
    { value: 'Tissemsilt', label: 'تيسمسيلت' },
    { value: 'Theniet El Had', label: 'ثنية الحد' },
    { value: 'Bordj Bou Naama', label: 'برج بونعامة' },
    { value: 'Lardjem', label: 'لرجام' },
    { value: 'Bordj Emir Abdelkader', label: 'برج الأمير عبد القادر' },
    { value: 'Khemisti', label: 'خميستي' },
    { value: 'Beni Chaib', label: 'بني شعيب' },
    { value: 'Sidi Boutouchent', label: 'سيدي بوتوشنت' },
    { value: 'Lazharia', label: 'لازهارية' },
    { value: 'Boucaid', label: 'بوقايد' },
    { value: 'Sidi Lantri', label: 'سيدي لانتري' },
    { value: 'Ammari', label: 'عماري' },
    { value: 'Ouled Bessem', label: 'أولاد بسام' }
  ],
  'El Oued': [
    { value: 'El Oued', label: 'الوادي' },
    { value: 'Robbah', label: 'الرباح' },
    { value: 'Debila', label: 'الدبيلة' },
    { value: 'Hassi Khelifa', label: 'حاسي خليفة' },
    { value: 'Reguiba', label: 'الرقيبة' },
    { value: 'Guemar', label: 'قمار' },
    { value: 'Kouinine', label: 'كوينين' },
    { value: 'Mih Ouansa', label: 'ميه ونسة' },
    { value: 'Bayadha', label: 'بياضة' },
    { value: 'Sidi Aoun', label: 'سيدي عون' },
    { value: 'Trifaoui', label: 'تريفاوي' },
    { value: 'Oum Touyour', label: 'أم الطيور' },
    { value: 'Nakhla', label: 'النخلة' },
    { value: 'Douar El Ma', label: 'دوار الماء' }
  ],
  'Khenchela': [
    { value: 'Khenchela', label: 'خنشلة' },
    { value: 'Ain Touila', label: 'عين الطويلة' },
    { value: 'Babar', label: 'بابار' },
    { value: 'Bouhmama', label: 'بوحمامة' },
    { value: 'Chechar', label: 'الششار' },
    { value: 'Kaïs', label: 'قايس' },
    { value: 'El Hamma', label: 'الحامة' },
    { value: 'El Mahmal', label: 'المحمل' },
    { value: 'El Ouldja', label: 'الولجة' },
    { value: 'Remila', label: 'الرميلة' },
    { value: 'Tamza', label: 'تامزة' },
    { value: 'Yabous', label: 'يابوس' },
    { value: 'Ouled Rechache', label: 'أولاد رشاش' },
    { value: 'Ensigha', label: 'انسيغة' }
  ],
  'Souk Ahras': [
    { value: 'Souk Ahras', label: 'سوق أهراس' },
    { value: 'Sedrata', label: 'سدراتة' },
    { value: 'Haddada', label: 'الحدادة' },
    { value: 'Mechroha', label: 'مشروحة' },
    { value: 'Ouled Driss', label: 'أولاد دريس' },
    { value: 'Taoura', label: 'تاورة' },
    { value: 'Zaarouria', label: 'الزعرورية' },
    { value: 'Khedara', label: 'الخضارة' },
    { value: 'Ouillen', label: 'ويلان' },
    { value: 'Bir Bouhouche', label: 'بئر بوحوش' },
    { value: 'M\'daourouch', label: 'مداوروش' },
    { value: 'Ain Zana', label: 'عين الزانة' },
    { value: 'Ain Soltane', label: 'عين السلطان' },
    { value: 'Ragouba', label: 'رقوبة' }
  ],
  'Tipaza': [
    { value: 'Tipaza', label: 'تيبازة' },
    { value: 'Cherchell', label: 'شرشال' },
    { value: 'Kolea', label: 'القليعة' },
    { value: 'Bou Ismail', label: 'بوسماعيل' },
    { value: 'Hadjout', label: 'حجوط' },
    { value: 'Fouka', label: 'فوكة' },
    { value: 'Douaouda', label: 'دواعودة' },
    { value: 'Chaiba', label: 'الشعيبة' },
    { value: 'Ain Tagourait', label: 'عين تاقورايت' },
    { value: 'Nador', label: 'نادور' },
    { value: 'Sidi Amar', label: 'سيدي عمار' },
    { value: 'Menaceur', label: 'مناصر' },
    { value: 'Bourkika', label: 'بورقيقة' },
    { value: 'Messelmoun', label: 'مسلمون' },
    { value: 'Larhat', label: 'لحارت' }
  ],
  'Mila': [
    { value: 'Mila', label: 'ميلة' },
    { value: 'Chelghoum Laid', label: 'شلغوم العيد' },
    { value: 'Ferdjioua', label: 'فرجيوة' },
    { value: 'Tadjenanet', label: 'تاجنانت' },
    { value: 'Grarem Gouga', label: 'قرارم قوقة' },
    { value: 'Rouached', label: 'رواشد' },
    { value: 'Sidi Merouane', label: 'سيدي مروان' },
    { value: 'Oued Athmania', label: 'وادي العثمانية' },
    { value: 'Teleghma', label: 'تلاغمة' },
    { value: 'Bouhatem', label: 'بوحاتم' },
    { value: 'Oued Endja', label: 'وادي النجاء' },
    { value: 'Zeghaia', label: 'زغاية' },
    { value: 'Terrai Bainen', label: 'ترعي باينان' },
    { value: 'Ain Beida Harriche', label: 'عين البيضاء حريش' }
  ],
  'Ain Defla': [
    { value: 'Ain Defla', label: 'عين الدفلى' },
    { value: 'Miliana', label: 'مليانة' },
    { value: 'Khemis Miliana', label: 'خميس مليانة' },
    { value: 'El Attaf', label: 'العطاف' },
    { value: 'Boumedfaa', label: 'بومدفع' },
    { value: 'Djendel', label: 'جندل' },
    { value: 'El Abadia', label: 'العبادية' },
    { value: 'Ain Lechiakh', label: 'عين لشياخ' },
    { value: 'Bordj Emir Khaled', label: 'برج الأمير خالد' },
    { value: 'Arib', label: 'عريب' },
    { value: 'Tiberkanine', label: 'تبركانين' },
    { value: 'Rouina', label: 'روينة' },
    { value: 'Djelida', label: 'جليدة' },
    { value: 'Zeddine', label: 'زدين' }
  ],
  'Naama': [
    { value: 'Naama', label: 'النعامة' },
    { value: 'Mecheria', label: 'مشرية' },
    { value: 'Ain Sefra', label: 'عين الصفراء' },
    { value: 'Tiout', label: 'تيوت' },
    { value: 'Sfissifa', label: 'صفيصيفة' },
    { value: 'Moghrar', label: 'مغرار' },
    { value: 'Assela', label: 'عسلة' },
    { value: 'Kasdir', label: 'كاصدير' },
    { value: 'El Biod', label: 'البيوض' },
    { value: 'Djeniene Bourzeg', label: 'جنين بورزق' }
  ],
  'Ain Temouchent': [
    { value: 'Ain Temouchent', label: 'عين تموشنت' },
    { value: 'Beni Saf', label: 'بني صاف' },
    { value: 'El Malah', label: 'المالح' },
    { value: 'Ain El Arbaa', label: 'عين الأربعاء' },
    { value: 'Hammam Bou Hadjar', label: 'حمام بوحجر' },
    { value: 'El Amria', label: 'العامرية' },
    { value: 'Sidi Ben Adda', label: 'سيدي بن عدا' },
    { value: 'Oulhaca El Gheraba', label: 'ولحاصة الغرابة' },
    { value: 'Tamzoura', label: 'تامزورة' },
    { value: 'Terga', label: 'ترقة' },
    { value: 'Chaabet El Ham', label: 'شعبة الحم' }
  ],
  'Ghardaia': [
    { value: 'Ghardaia', label: 'غرداية' },
    { value: 'Berriane', label: 'بريان' },
    { value: 'El Guerrara', label: 'القرارة' },
    { value: 'Metlili', label: 'متليلي' },
    { value: 'Bounoura', label: 'بونورة' },
    { value: 'Dhayet Bendhahoua', label: 'ضاية بن ضحوة' },
    { value: 'El Atteuf', label: 'العطف' },
    { value: 'Zelfana', label: 'زلفانة' },
    { value: 'Mansoura', label: 'منصورة' },
    { value: 'Beni Isguen', label: 'بني يسقن' }
  ],
  'Relizane': [
    { value: 'Relizane', label: 'غليزان' },
    { value: 'Oued Rhiou', label: 'وادي رهيو' },
    { value: 'Zemmora', label: 'زمورة' },
    { value: 'Yellel', label: 'يلل' },
    { value: 'Ammi Moussa', label: 'عمي موسى' },
    { value: 'Mazouna', label: 'مازونة' },
    { value: 'Sidi M\'hamed Ben Ali', label: 'سيدي محمد بن علي' },
    { value: 'Oued El Djemaa', label: 'وادي الجمعة' },
    { value: 'El Matmar', label: 'المطمر' },
    { value: 'Ramka', label: 'رمكة' },
    { value: 'Ain Tarek', label: 'عين طارق' },
    { value: 'Beni Dergoun', label: 'بني درقون' },
    { value: 'Lahlef', label: 'لهلاف' }
  ]
}
ngOnChanges(changes: SimpleChanges): void {
  if (changes['product'] && this.product) {
    this.order.product = this.product.title;
    this.order.price = this.product.price;
    
  }

  if (changes['selectedSize']) {
    this.order.size = this.selectedSize;
  }

  if (changes['selectedQuantity']) {
    this.order.quantity = this.selectedQuantity;
  }
  if (changes['selectedColor']) {
  this.order.color = this.selectedColor;
}
}

  municipalities: (string | { value: string; label: string })[] = [];

 algeriaCities: { value: string; label: string }[] = [
  { value: 'Adrar', label: 'أدرار' },
  { value: 'Chlef', label: 'الشلف' },
  { value: 'Laghouat', label: 'الأغواط' },
  { value: 'Oum El Bouaghi', label: 'أم البواقي' },
  { value: 'Batna', label: 'باتنة' },
  { value: 'Béjaïa', label: 'بجاية' },
  { value: 'Biskra', label: 'بسكرة' },
  { value: 'Bechar', label: 'بشار' },
  { value: 'Blida', label: 'البليدة' },
  { value: 'Bouira', label: 'البويرة' },
  { value: 'Tamanrasset', label: 'تمنراست' },
  { value: 'Tebessa', label: 'تبسة' },
  { value: 'Tlemcen', label: 'تلمسان' },
  { value: 'Tiaret', label: 'تيارت' },
  { value: 'Tizi Ouzou', label: 'تيزي وزو' },
  { value: 'Alger', label: 'الجزائر' },
  { value: 'Djelfa', label: 'الجلفة' },
  { value: 'Jijel', label: 'جيجل' },
  { value: 'Setif', label: 'سطيف' },
  { value: 'Saida', label: 'سعيدة' },
  { value: 'Skikda', label: 'سكيكدة' },
  { value: 'Sidi Bel Abbes', label: 'سيدي بلعباس' },
  { value: 'Annaba', label: 'عنابة' },
  { value: 'Guelma', label: 'قالمة' },
  { value: 'Constantine', label: 'قسنطينة' },
  { value: 'Medea', label: 'المدية' },
  { value: 'Mostaganem', label: 'مستغانم' },
  { value: 'M\'Sila', label: 'المسيلة' },
  { value: 'Mascara', label: 'معسكر' },
  { value: 'Ouargla', label: 'ورقلة' },
  { value: 'Oran', label: 'وهران' },
  { value: 'El Bayadh', label: 'البيض' },
  { value: 'Illizi', label: 'إليزي' },
  { value: 'Bordj Bou Arreridj', label: 'برج بوعريريج' },
  { value: 'Boumerdes', label: 'بومرداس' },
  { value: 'El Tarf', label: 'الطارف' },
  { value: 'Tindouf', label: 'تندوف' },
  { value: 'Tissemsilt', label: 'تيسمسيلت' },
  { value: 'El Oued', label: 'الوادي' },
  { value: 'Khenchela', label: 'خنشلة' },
  { value: 'Souk Ahras', label: 'سوق أهراس' },
  { value: 'Tipaza', label: 'تيبازة' },
  { value: 'Mila', label: 'ميلة' },
  { value: 'Ain Defla', label: 'عين الدفلى' },
  { value: 'Naama', label: 'النعامة' },
  { value: 'Ain Temouchent', label: 'عين تموشنت' },
  { value: 'Ghardaia', label: 'غرداية' },
  { value: 'Relizane', label: 'غليزان' }
];
  
  sizes: string[] = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL'];
  private destroyed = false;

  constructor(
    private orderService: OrderService,
    private productService: ProductService,
    private cdr: ChangeDetectorRef
  ) {
    this.loadProducts();
  }

  ngOnDestroy(): void {
    this.destroyed = true;
  }

  onCityChange() {
    // Reset municipality when city changes
    this.selectedMunicipality = '';
    this.order.address = '';
    
    // Get municipalities for selected city (case-insensitive)
    const selectedCity = this.selectedCity;
    if (selectedCity && this.cityMunicipalities[selectedCity]) {
      this.municipalities = this.cityMunicipalities[selectedCity];
    } else {
      this.municipalities = [];
    }
  }

  onMunicipalityChange() {
    // Combine city and municipality for the full address
    this.order.address = `${this.selectedCity} - ${this.selectedMunicipality}`;
  }

//====================
//close the success modal
//====================
  closeSuccessModal(): void {
  this.orderSuccess = false;
}

  submitOrder(form: NgForm) {
    
    if (form.invalid) {
      form.control.markAllAsTouched();
      return;
    }

    if (!this.selectedCity || !this.selectedMunicipality) {
      alert('Please select both city and municipality');
      return;
    }

    if (this.isSubmitting) {
      return;
    }
    this.orderSuccess = false;
    this.isSubmitting = true;
    this.render();

    this.orderService.createOrder(this.order).subscribe({
      next: (response) => {
        console.log('Order created:', response.order);
        this.orderSuccess = true;

        form.resetForm();
        this.selectedCity = '';
        this.selectedMunicipality = '';
        this.municipalities = [];
        this.order = this.createEmptyOrder();
        this.isSubmitting = false;
        this.loadProducts();
        this.render();
      },
      error: (err: any) => {
        console.log(err);
        this.isSubmitting = false;
        this.render();
        alert('Failed to submit order. Please try again.');
      }
    });
  }

  private loadProducts(): void {
    this.productService.getProducts().subscribe({
      next: (products: Product[]) => {
        this.products = products;

        if (!this.order.product && products.length > 0) {
          this.order.product = products[0].title;
        }

        this.render();
      },
      error: (err: any) => {
        console.log(err);
        this.render();
      },
    });
  }

  onProductChange(): void {
  const selectedProduct = this.products.find(
    product => product.title === this.order.product,
    
  );

  if (selectedProduct) {
    this.order.price = selectedProduct.price;
  }
}

  private createEmptyOrder(): Order {
    return {
      customerName: '',
      phone: '',
      address: '',
      product: '',
      size: 'M',
      quantity: 1,
      price: 0,
      status: 'pending',
      orderDate: new Date(),
    };
  }

  private render(): void {
    if (!this.destroyed) {
      this.cdr.markForCheck();
    }
  }



  getMunicipalityValue(municipality: string | { value: string; label: string }): string {
  return typeof municipality === 'string'
    ? municipality
    : municipality.value;
}

getMunicipalityLabel(municipality: string | { value: string; label: string }): string {
  return typeof municipality === 'string'
    ? municipality
    : municipality.label;
}
}
