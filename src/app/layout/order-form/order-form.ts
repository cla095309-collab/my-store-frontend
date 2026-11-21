import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component,Input,SimpleChanges, OnDestroy } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { Order } from '../../models/order';
import { OrderService } from '../../services/order.service';
import { ProductService } from '../../services/product';
import { Product } from '../../models/product';

@Component({
  selector: 'app-order-form',
  imports: [CommonModule, FormsModule],
  templateUrl: './order-form.html',
  styleUrl: './order-form.css',
})
export class OrderForm implements OnDestroy {

  @Input() product!: Product;
  isSubmitting = false;
  order: Order = this.createEmptyOrder();
  selectedCity = '';
  selectedMunicipality = '';
  products: Product[] = [];
  // City to Municipalities mapping
  cityMunicipalities: { [key: string]: string[] } = {'Adrar': [
  'Adrar','Tamest','Charouine','Reggane','In Zghmir','Tit','Fenoughil',
  'Zaouiet Kounta','Aoulef','Tamentit','Tamanrasset','Timimoun','Tsabit','Ouled Ahmed Timmi'
],'Chlef': [
  'Chlef','Tenes','El Karimia','Tadjena','Oued Fodda','Oued Sly','Boukadir',
  'Beni Haoua','Ouled Fares','Sendjas','Zeboudja','Abou El Hassan','El Marsa',
  'Harchoun','Ouled Ben Abdelkader','Sidi Akkacha','Talassa','Taougrit','Sidi Abderrahmane'
],'Laghouat': [
  'Laghouat','Aflou','Ksar El Hirane','Hassi R\'Mel','Brida','El Ghicha',
  'Hadj Mechri','Oued Morra','Gueltat Sidi Saad','Ain Madhi','Tadjmout',
  'Sidi Makhlouf','Sebgag','Sidi Bouzid','El Assafia'
],'Oum El Bouaghi': [
  'Oum El Bouaghi','Ain Beida','Ain M\'lila','Ain Fakroun','Ksar Sbahi',
  'Fkirina','Souk Naamane','Ain Babouche','Ain Kercha','Berriche',
  'El Belala','El Amiria','Hanchir Toumghani','Meskiana','Sigus'
],'Batna': [
  'Batna','Arris','Barika','Merouana','Ain Touta','N\'gaous','Timgad',
  'Ksar Bellezma','Tazoult','Seggana','Seriana','Bouzina','T\'kout',
  'Menaa','El Madher','Oued Chaaba','Chemora','Fesdis','Ichemoul'
],'Béjaïa': [
  'Béjaïa','Akbou','Amizour','El Kseur','Sidi Aich','Tazmalt','Barbacha',
  'Kherrata','Adekar','Aokas','Tichy','Souk El Tenine','Beni Maouche',
  'Ighil Ali','Ouzellaguen','Chemini','Seddouk','Timezrit'
],'Biskra': [
  'Biskra','Tolga','Sidi Okba','El Kantara','Ourlal','M\'chouneche',
  'El Ghrous','Doucen','Zeribet El Oued','Lioua','El Outaya','Ain Naga',
  'El Haouch','Chetma'
],'Béchar': [
  'Béchar','Kenadsa','Abadla','Taghit','Igli','Beni Ounif','Tabelbala',
  'Meridja','Lahmar','El Ouata','Boukais','Mechraa Houari Boumediene'
],'Blida': [
  'Blida','Boufarik','Bougara','Oued El Alleug','Mouzaia','Meftah',
  'El Affroun','Chiffa','Soumaa','Beni Mered','Beni Tamou','Bougara',
  'Ouled Yaich','Larbaa','Hammam Melouane'
],'Bouira': [
  'Bouira','Lakhdaria','Sour El Ghozlane','Ain Bessem','Haizer',
  'Bechloul','El Hachimia','M\'chedallah','Kadiria','Bordj Okhriss',
  'Djebahia','Ain Laloui','El Asnam','Raouraoua'
],'Tamanrasset': [
  'Tamanrasset','In Salah','In Guezzam','Abalessa','Idles','Tazrouk',
  'In Amguel','Tin Zaouatine','Foggaret Ezzoua','Tit','Ain Guezzam'
],'Tébessa': [
  'Tébessa','Bir El Ater','Cheria','El Ouenza','El Aouinet','El Ma Labiodh',
  'Negrine','Morsott','El Kouif','El Ogla','Bekkaria','Boukhadra',
  'El Meridj','Ouenza','Ferkane'
],'Tlemcen': [
  'Tlemcen','Maghnia','Remchi','Ghazaouet','Nedroma','Hennaya','Sebdou',
  'Beni Mester','El Fehoul','Ain Tellout','Beni Snous','Chetouane',
  'Mansourah','Sidi Abdelli','Sidi Djillali','Souani','Bab El Assa'
],'Tiaret': [
  'Tiaret','Sougueur','Frenda','Mahdia','Ksar Chellala','Ain Deheb',
  'Medrissa','Ain Kermes','Rahouia','Meghila','Dahmouni','Sidi Hosni',
  'Tagdemt','Zmalet El Emir Abdelkader'
],'Tizi Ouzou': [
  'Tizi Ouzou','Azazga','Draa Ben Khedda','Boghni','Bouzeguene',
  'Ain El Hammam','Larbaa Nath Irathen','Tigzirt','Azeffoun','Ouacif',
  'Ait Yahia','Ait Oumalou','Beni Douala','Beni Yenni','Mekla','Tizi Rached'
],'Algiers': [
  'Sidi Mhamed','Bab El Oued','El Harrach','Kouba','Hydra','Bouzareah',
  'Bir Mourad Rais','El Biar','Birkhadem','Dar El Beida','Rouiba',
  'Reghaia','Baba Hassen','Cheraga','Draria','Dely Ibrahim','Zeralda',
  'Staoueli','Ain Taya','Hussein Dey','Bologhine'
],'Djelfa': [
  'Djelfa','Hassi Bahbah','Ain Oussera','Messaad','El Idrissia',
  'Dar Chioukh','Charef','Faidh El Botma','Birine','Zaccar',
  'Sidi Ladjel','Ain El Ibel','Moudjebara','Hassi El Euch'
],'Jijel': [
  'Jijel','El Milia','Taher','Djimla','Chekfa','Sidi Maarouf',
  'Kheiri Oued Adjoul','Ziama Mansouriah','El Aouana','Selma Benziada',
  'Boudriaa Ben Yadjis','Texenna','Ghebala','Settara'
],'Sétif': [
  'Sétif','El Eulma','Ain Oulmene','Ain Azel','Bougaa','Beni Ourtilane',
  'Bouandas','Bazer Sakhra','Hammam Sokhna','Hammam Guergour',
  'Salah Bey','Guidjel','Ain Arnat','Ain Abessa','Ain El Kebira'
],'Saïda': [
  'Saida','Ain El Hadjar','Youb','Sidi Boubekeur','Ouled Khaled',
  'Sidi Amar','Hounet','Doui Thabet','Sidi Ahmed','Tircine'
],'Skikda': [
  'Skikda','El Harrouch','Azzaba','Collo','Tamalous','Ramdane Djamel',
  'Ben Azzouz','Ain Kechra','Ouled Attia','Zitouna','Filfila',
  'Beni Zid','Kerkera','Es Sebt','Oum Toub','Sidi Mezghiche'
],'Sidi Bel Abbès': [
  'Sidi Bel Abbès','Telagh','Sfisef','Ben Badis','Tessala',
  'Mostefa Ben Brahim','Ain El Berd','Sidi Ali Boussidi',
  'Moulay Slissen','Sidi Lahcene','Marhoum','Tenira','Hassi Zahana',
  'Redjem Demouche','Tabia','Sehala Thaoura','Tilmouni'
],'Annaba': [
  'Annaba','El Bouni','El Hadjar','Sidi Amar','Berrahal',
  'Chetaibi','Ain Berda','Seraidi','Oued El Aneb','Treat',
  'Sidi Salem','Sidi Brahim','Eulma','Bouchetata'
],'Guelma': [
  'Guelma','Bouchegouf','Hammam Debagh','Hammam N\'Bails',
  'Ain Hessainia','Boumahra Ahmed','Oued Zenati','Belkheir',
  'Tamlouka','Hammam Ouled Ali','Khezara','Nechmaya','Guelaat Bou Sbaa'
],'Constantine': [
  'Constantine','El Khroub','Hamma Bouziane','Ain Smara',
  'Didouche Mourad','Zighoud Youcef','Ibn Ziad','Ouled Rahmoun',
  'Beni Hamiden','Mansourah','Ain Abid'
],'Médéa': [
  'Médéa','Berrouaghia','Ksar El Boukhari','Souaghi',
  'Ain Boucif','Ouzera','Beni Slimane','El Omaria',
  'Seghouane','Tamesguida','Tablat','Djouab','Chahbounia'
],'Mostaganem': [
  'Mostaganem','Ain Tedles','Bouguirat','Sidi Ali',
  'Sidi Lakhdar','Hassi Mameche','Ain Nouissy',
  'Khadra','Fornaka','Mazagran','Stidia','Tazgait'
],'M\'Sila': [
  'M\'Sila','Bou Saada','Hammam Dhalaa','Ain El Hadjel',
  'Sidi Aissa','Magra','Bousaada','Ouled Derradj',
  'Chellal','El Hamel','Maarif','Menaa','Djebel Messaad'
],'Mascara': [
  'Mascara','Sig','Ghriss','Tighennif','Oued Taria',
  'Bou Hanifia','Mohammedia','Ain Fekan','El Bordj',
  'El Gaada','Zahana','Ferraguig','Sidi Kada','El Keurt'
],'Ouargla': [
  'Ouargla','Hassi Messaoud','Rouissat','N\'goussa',
  'Sidi Khouiled','El Borma','El Hadjira',
  'Megarine','Taibet','Temacine','El Allia','Benaceur'
],'Oran': [
  'Oran','Bir El Djir','Es Senia','Arzew','Mers El Kebir',
  'Ain El Turk','Bethioua','Oued Tlelat','Gdyel','Misserghin',
  'Bousfer','Hassi Bounif','Hassi Ben Okba','Boutlelis','El Kerma'
],'El Bayadh': [
  'El Bayadh','Boualem','Brezina','Rogassa','El Abiodh Sidi Cheikh',
  'El Kheiter','Boussemghoun','Stitten','Kef El Ahmar','El Mehara',
  'Chellala','Arbaouat','Sidi Ameur','Sidi Tifour'
],'Illizi': [
  'Illizi','Djanet','In Amenas','Bordj El Houasse','Debdeb',
  'In Salah','In Guezzam','Ain El Bordj','Tarat','Iherir'
],'Bordj Bou Arreridj': [
  'Bordj Bou Arreridj','Bordj Ghedir','Ras El Oued','Mansoura',
  'Medjana','Teniet En Nasr','El Ach','Ain Taghrout','Bir Kasdali',
  'El Mhir','Sidi Embarek','Hasnaoua','Tixter','Khelil'
],'Boumerdès': [
  'Boumerdès','Boudouaou','Thenia','Dellys','Naciria',
  'Khemis El Khechna','Isser','Zemmouri','Baghlia','Bordj Menaiel',
  'Chabet El Ameur','Ouled Moussa','Si Mustapha','Tidjelabine','Corso'
],'El Tarf': [
  'El Tarf','El Kala','Ben M\'hidi','Bouteldja','Drean',
  'Besbes','Bouhadjar','Asfour','Zerizer','Chebaita Mokhtar',
  'Hammam Beni Salah','Lac des Oiseaux','Souarekh'
],'Tindouf': [
  'Tindouf','Oum El Assel','Beni Abbes','Gara Djebilet',
  'Tindouf Centre'
],'Tissemsilt': [
  'Tissemsilt','Theniet El Had','Bordj Bou Naama','Lardjem',
  'Bordj Emir Abdelkader','Khemisti','Beni Chaib','Sidi Boutouchent',
  'Lazharia','Boucaid','Sidi Lantri','Ammari','Ouled Bessem'
],'El Oued': [
  'El Oued','Robbah','Debila','Hassi Khelifa','Reguiba',
  'Guemar','Kouinine','Mih Ouansa','Bayadha','Sidi Aoun',
  'Trifaoui','Oum Touyour','Nakhla','Douar El Ma'
],'Khenchela': [
  'Khenchela','Ain Touila','Babar','Bouhmama','Chechar',
  'Kaïs','El Hamma','El Mahmal','El Ouldja','Remila',
  'Tamza','Yabous','Ouled Rechache','Ensigha'
],'Souk Ahras': [
  'Souk Ahras','Sedrata','Haddada','Mechroha','Ouled Driss',
  'Taoura','Zaarouria','Khedara','Ouillen','Bir Bouhouche',
  'M\'daourouch','Ain Zana','Ain Soltane','Ragouba'
],'Tipaza': [
  'Tipaza','Cherchell','Kolea','Bou Ismail','Hadjout',
  'Fouka','Douaouda','Chaiba','Ain Tagourait','Nador',
  'Sidi Amar','Menaceur','Bourkika','Messelmoun','Larhat'
],'Mila': [
  'Mila','Chelghoum Laid','Ferdjioua','Tadjenanet','Grarem Gouga',
  'Rouached','Sidi Merouane','Oued Athmania','Teleghma',
  'Bouhatem','Oued Endja','Zeghaia','Terrai Bainen','Ain Beida Harriche'
],'Aïn Defla': [
  'Ain Defla','Miliana','Khemis Miliana','El Attaf','Boumedfaa',
  'Djendel','El Abadia','Ain Lechiakh','Bordj Emir Khaled',
  'Arib','Tiberkanine','Rouina','Djelida','Zeddine'
],'Naâma': [
  'Naama','Mecheria','Ain Sefra','Tiout','Sfissifa',
  'Moghrar','Assela','Kasdir','El Biod','Djeniene Bourzeg'
],'Aïn Témouchent': [
  'Ain Temouchent','Beni Saf','El Malah','Ain El Arbaa',
  'Hammam Bou Hadjar','El Amria','Sidi Ben Adda',
  'Oulhaca El Gheraba','Tamzoura','Terga','Chaabet El Ham'
],'Ghardaïa': [
  'Ghardaia','Berriane','El Guerrara','Metlili','Bounoura',
  'Dhayet Bendhahoua','El Atteuf','Zelfana','Mansoura','Beni Isguen'
],'Relizane': [
  'Relizane','Oued Rhiou','Zemmora','Yellel','Ammi Moussa',
  'Mazouna','Sidi M\'hamed Ben Ali','Oued El Djemaa',
  'El Matmar','Ramka','Ain Tarek','Beni Dergoun','Lahlef'
],
  };
ngOnChanges(changes: SimpleChanges): void {
  if (changes['product'] && this.product) {
    this.order.product = this.product.title;
    this.order.price = this.product.price;
  }
}

  municipalities: string[] = [];

  algeriaCities = [
    'Adrar', 'Chlef', 'Laghouat', 'Oum El Bouaghi', 'Batna',
    'Béjaïa', 'Biskra', 'Béchar', 'Blida', 'Bouira',
    'Tamanrasset', 'Tébessa', 'Tlemcen', 'Tiaret', 'Tizi Ouzou',
    'Algiers', 'Djelfa', 'Jijel', 'Sétif', 'Saïda',
    'Skikda', 'Sidi Bel Abbès', 'Annaba', 'Guelma', 'Constantine',
    'Médéa', 'Mostaganem', 'M’Sila', 'Mascara', 'Ouargla',
    'Oran', 'El Bayadh', 'Illizi', 'Bordj Bou Arréridj',
    'Boumerdès', 'El Tarf', 'Tindouf', 'Tissemsilt', 'El Oued',
    'Khenchela', 'Souk Ahras', 'Tipaza', 'Mila', 'Aïn Defla',
    'Naâma', 'Aïn Témouchent', 'Ghardaïa', 'Relizane',
    'Timimoun', 'Bordj Badji Mokhtar', 'Ouled Djellal',
    'Béni Abbès', 'In Salah', 'In Guezzam',
    'Touggourt', 'Djanet', 'El M’Ghair', 'El Meniaa'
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

    this.isSubmitting = true;
    this.render();

    this.orderService.createOrder(this.order).subscribe({
      next: (response) => {
        console.log('Order created:', response.order);
        alert('Order Submitted!');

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
}
