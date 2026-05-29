import { Component, Input, Output, EventEmitter } from '@angular/core';
import { Asset } from 'src/app/model/assert.model';

@Component({
  selector: 'app-asset-list',
  templateUrl: './asset-list.component.html',
})
export class AssetListComponent {
  @Input() assets!: Asset[];
  @Input() selected!: Asset;

  @Output() onSelect = new EventEmitter<Asset>();

  selectAsset(asset: Asset) {
    this.onSelect.emit(asset);
  }
}
