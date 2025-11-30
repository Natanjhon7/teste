import { Component, OnInit } from '@angular/core';
import { ProductsService, Product } from '../../services/products.service';
import { CartService } from '../../services/cart.service';
import { AlertController, LoadingController } from '@ionic/angular';
import { Router } from '@angular/router';

@Component({
  selector: 'app-products',
  templateUrl: './products.page.html',
  styleUrls: ['./products.page.scss'],
  standalone:false

})
export class ProductsPage implements OnInit {
  products: Product[] = [];
  filteredProducts: Product[] = [];
  currentFilter: string = 'all';
  isLoading: boolean = true;
  showAdminActions: boolean = true;

  constructor(
    private productsService: ProductsService,
    public cartService: CartService,
    private alertCtrl: AlertController,
    private loadingCtrl: LoadingController,
    private router: Router,
    
  ) {}

  ngOnInit() {
    this.loadProducts();
    this.checkAdminRole(); 
  }

  private checkAdminRole() {
   
    const userData = localStorage.getItem('user_data');
    if (userData) {
      const user = JSON.parse(userData);
      this.showAdminActions = user.role === 'admin';
    }
    console.log('👤 Ações admin:', this.showAdminActions);
  }

  loadProducts() {
    this.isLoading = true;
    
    this.productsService.getProducts().subscribe({
      next: (response: any) => {
        console.log('📦 Resposta completa da API:', response);
        
        let productsArray: Product[] = [];
        
        if (Array.isArray(response)) {
       
          productsArray = response;
        } else if (response && Array.isArray(response.data)) {
          
          productsArray = response.data;
        } else if (response && response.products) {
         
          productsArray = response.products;
        } else {
          console.warn('⚠️ Estrutura inesperada da API:', response);
          productsArray = [];
        }
        
        console.log('📦 Array de produtos extraído:', productsArray);
        
        this.products = productsArray.map(product => this.enrichProduct(product));
        this.filteredProducts = this.products;
        this.isLoading = false;
        
        console.log('✅ Produtos finais:', this.products);
      },
      error: (error) => {
        console.error('❌ Erro ao carregar produtos:', error);
        this.showAlert('Erro', 'Falha ao carregar produtos: ' + error.message);
        this.loadMockProducts();
      }
    });
  }

  async onEditProduct(product: Product) {
    console.log('✏️ Editar produto:', product);
    
    const alert = await this.alertCtrl.create({
      header: 'Editar Produto',
      message: `Editando: ${product.name}`,
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Salvar',
          handler: (data) => {
            this.updateProduct(product._id!, data);
          }
        }
      ],
      inputs: [
        {
          name: 'name',
          type: 'text',
          value: product.name,
          placeholder: 'Nome do produto'
        },
        {
          name: 'price',
          type: 'number',
          value: product.price,
          placeholder: 'Preço'
        },
        {
          name: 'stock',
          type: 'number', 
          value: product.stock,
          placeholder: 'Estoque'
        }
      ]
    });

    await alert.present();
  }

  async onDeleteProduct(product: Product) {
    const alert = await this.alertCtrl.create({
      header: 'Confirmar Exclusão',
      message: `Tem certeza que deseja excluir <strong>${product.name}</strong>?`,
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Excluir',
          handler: () => {
            this.deleteProduct(product._id!);
          }
        }
      ]
    });

    await alert.present();
  }

  async onAddProduct() {
    const alert = await this.alertCtrl.create({
      header: 'Adicionar Produto',
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Adicionar',
          handler: (data) => {

            const productData = {
            name: data.name,
            description: data.description,
            price: Number(data.price), // 🔥 CONVERTER para número
            stock: Number(data.stock), // 🔥 CONVERTER para número
            category: '6903e59c0df734e509a4e865', // 🔥 ID FIXO da categoria Cervejas
            alcoholContent: 5.0, // 🔥 VALOR PADRÃO
            volume: '330ml', // 🔥 VALOR PADRÃO
            brand: data.brand || 'Marca não informada'
          };

            this.createProduct(data);
          }
          
        }
      ],
      inputs: [
        {
          name: 'name',
          type: 'text',
          placeholder: 'Nome do produto'
        },
        {
          name: 'description', 
          type: 'text',
          placeholder: 'Descrição'
        },
        {
          name: 'price',
          type: 'number',
          placeholder: 'Preço'
        },
        {
          name: 'stock',
          type: 'number',
          placeholder: 'Estoque'
        },
        {
          name: 'category',
          type: 'text',
          placeholder: 'ID da Categoria'
        }
      ]
    });

    await alert.present();
  }


  private createProduct(productData: any) {
    this.showLoading('Criando produto...');

     console.log('📤 Dados sendo enviados:', productData);
    
    this.productsService.createProduct(productData).subscribe({
      next: (response) => {
        console.log('✅ Produto criado:', response);
        this.hideLoading();
        this.showAlert('Sucesso', 'Produto criado com sucesso!');
        this.loadProducts();
      },
      error: (error) => {
        console.error('❌ Erro ao criar produto:', error);
        console.error('❌ Erro completo:', error);
      console.error('❌ Mensagem de erro:', error.error); 
        this.hideLoading();
        this.showAlert('Erro', 'Falha ao criar produto: ' + error.message);
      }
    });
  }

  private updateProduct(productId: string, productData: any) {
    this.showLoading('Atualizando produto...');
    
    this.productsService.updateProduct(productId, productData).subscribe({
      next: (response) => {
        console.log('✅ Produto atualizado:', response);
        this.hideLoading();
        this.showAlert('Sucesso', 'Produto atualizado com sucesso!');
        this.loadProducts();
      },
      error: (error) => {
        console.error('❌ Erro ao atualizar produto:', error);
        this.hideLoading();
        this.showAlert('Erro', 'Falha ao atualizar produto: ' + error.message);
      }
    });
  }

  private deleteProduct(productId: string) {
    this.showLoading('Excluindo produto...');
    
    this.productsService.deleteProduct(productId).subscribe({
      next: (response) => {
        console.log('✅ Produto excluído:', response);
        this.hideLoading();
        this.showAlert('Sucesso', 'Produto excluído com sucesso!');
        this.loadProducts();
      },
      error: (error) => {
        console.error('❌ Erro ao excluir produto:', error);
        this.hideLoading();
        this.showAlert('Erro', 'Falha ao excluir produto: ' + error.message);
      }
    });
  }


  private async showLoading(message: string) {
    const loading = await this.loadingCtrl.create({
      message,
      duration: 3000
    });
    await loading.present();
  }

  private async hideLoading() {
    await this.loadingCtrl.dismiss();
  }

  private enrichProduct(product: any): Product {
    return {
      ...product,
      image: this.getProductImage(product),
      available: (product.stock > 0) && (product.isActive !== false)
    };
  }

  private getProductImage(product: Product): string {
  const imageMap: { [key: string]: string } = {
    'heineken': 'https://images.unsplash.com/photo-1584559580886-41e62a5db2c9?w=150',
    'brahma': 'https://images.unsplash.com/photo-1608271928520-0e8e22363c16?w=150',
    'smirnoff': 'https://images.unsplash.com/photo-1578911372317-eb5c1b6de15f?w=150',
    'red bull': 'https://images.unsplash.com/photo-1603398938373-e54da0bb5e48?w=150',
    'skol': 'https://images.unsplash.com/photo-1608271928520-0e8e22363c16?w=150',
    'coca-cola': 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=150'
  };

  const productName = product.name.toLowerCase();

  for (const [brand, image] of Object.entries(imageMap)) {
    if (productName.includes(brand)) {
      return image;
    }
  }

  if (product.category?.name?.toLowerCase().includes('cerveja')) {
    return 'https://images.unsplash.com/photo-1608271928520-0e8e22363c16?w=150';
  } else if (product.category?.name?.toLowerCase().includes('refrigerante')) {
    return 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=150';
  } else {
    return 'https://images.unsplash.com/photo-1603398938373-e54da0bb5e48?w=150';
  }
}

  

  // Fallback com produtos mock
  private loadMockProducts() {
    console.log('🔄 Carregando produtos mock...');
    
    this.products = [
      {
        _id: '1',
        name: 'Heineken Long Neck',
        description: 'Cerveja Heineken 330ml',
        price: 8.9,
        category: {
          _id: '1',
          name: 'Cervejas',
          description: 'Cervejas nacionais e importadas',
          isActive: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        stock: 50,
        alcoholContent: 5,
        volume: '330ml',
        brand: 'Heineken',
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        image: 'https://via.placeholder.com/80x80/4CAF50/FFFFFF?text=Heineken',
        available: true
      }
    ];
    
    this.filteredProducts = this.products;
    this.isLoading = false;
  }

  filterProducts(event: any) {
    this.currentFilter = event.detail.value;
    
    if (this.currentFilter === 'all') {
      this.filteredProducts = this.products;
    } else if (this.currentFilter === 'cerveja') {
      this.filteredProducts = this.products.filter(
        product => product.category?.name?.toLowerCase().includes('cerveja')
      );
    } else if (this.currentFilter === 'bebida') {
      this.filteredProducts = this.products.filter(
        product => product.category?.name?.toLowerCase().includes('bebida') ||
                   product.category?.name?.toLowerCase().includes('refrigerante')
      );
    }
  }

  async addToCart(product: Product) {
    if (!product.available) {
      await this.showAlert('Indisponível', 'Este produto não está disponível no momento.');
      return;
    }

    this.cartService.addToCart(product, 1);
    
    const alert = await this.alertCtrl.create({
      header: 'Adicionado! 🛒',
      message: `${product.name} adicionado ao carrinho`,
      buttons: ['OK']
    });
    
    await alert.present();
  }

  async doRefresh(event: any) {
    this.loadProducts();
    setTimeout(() => {
      event.target.complete();
    }, 1000);
  }

  async showProductInfo(product: Product) {
    let info = `
      <strong>${product.name}</strong><br>
      ${product.description}<br>
      Preço: R$ ${product.price.toFixed(2)}<br>
      Estoque: ${product.stock} unidades
    `;
    
    if (product.alcoholContent) {
      info += `<br>Teor alcoólico: ${product.alcoholContent}%`;
    }
    
    if (product.volume) {
      info += `<br>Volume: ${product.volume}`;
    }
    
    if (product.brand) {
      info += `<br>Marca: ${product.brand}`;
    }
    
    await this.showAlert('Informações do Produto', info);
  }

  private async showAlert(header: string, message: string) {
    const alert = await this.alertCtrl.create({
      header,
      message,
      buttons: ['OK']
    });
    await alert.present();
  }

  goToCart() {
  this.router.navigate(['/cart']);
}

// 🔥 FAZER LOGOUT
async logout() {
  const alert = await this.alertCtrl.create({
    header: 'Sair',
    message: 'Deseja realmente sair?',
    buttons: [
      {
        text: 'Cancelar',
        role: 'cancel'
      },
      {
        text: 'Sair',
        handler: () => {
          // Limpar dados de autenticação
          localStorage.removeItem('auth_token');
          localStorage.removeItem('user_data');
          this.router.navigate(['/login']);
        }
      }
    ]
  });
  await alert.present();
}
}