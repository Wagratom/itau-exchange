import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule } from '@angular/common/http';

import { AppComponent } from './app.component';
import { AppRoutingModule } from './app-routing.module';
import { IndexComponent } from './pages/index/index.component';
import { NotFoundComponent } from './pages/not-found/not-found.component';
import { AssetListComponent } from './componentes/asset-list/asset-list.component';
import { HeaderComponent } from './componentes/header/header.component';
import { OrderFormComponent } from './componentes/order-form/order-form.component';
import { OrdersPanelComponent } from './componentes/orders-panel/orders-panel.component';
import { PortfolioPanelComponent } from './componentes/portfolio-panel/portfolio-panel.component';
import { SparklineComponent } from './componentes/sparkline/sparkline.component';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@NgModule({
  declarations: [
    AppComponent,
    IndexComponent,
    NotFoundComponent,
    AssetListComponent,
    HeaderComponent,
    OrderFormComponent,
    OrdersPanelComponent,
    PortfolioPanelComponent,
    SparklineComponent,
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    FormsModule,
    HttpClientModule,
    CommonModule,
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}
