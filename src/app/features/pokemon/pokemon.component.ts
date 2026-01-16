import { Component, OnInit, HostListener, ElementRef, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { forkJoin, Observable } from 'rxjs';
import { ThemeService } from '../../core/services/theme.service';

interface Pokemon {
  name: string;
  url: string;
  id?: number;
  types?: Array<{
    type: {
      name: string;
    };
  }>;
  abilities?: Array<{
    ability: {
      name: string;
    };
  }>;
  stats?: Array<{
    base_stat: number;
    stat: {
      name: string;
    };
  }>;
  sprites?: {
    front_default: string;
  };
  height?: number;
  weight?: number;
}

interface PokemonDetail {
  id: number;
  name: string;
  sprites: {
    front_default: string;
    other?: {
      'official-artwork'?: {
        front_default: string;
      };
    };
  };
  types: Array<{
    type: {
      name: string;
    };
  }>;
  abilities: Array<{
    ability: {
      name: string;
    };
    is_hidden: boolean;
  }>;
  stats: Array<{
    base_stat: number;
    stat: {
      name: string;
    };
  }>;
  height: number;
  weight: number;
}

interface StatFilter {
  min: number;
  max: number;
  stat: string;
}

@Component({
  selector: 'app-pokemon',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="pokemon-container">
      <header class="pokemon-header">
        <h2>⚡ Pokémon Explorer</h2>
        <div class="header-actions">
          <div class="search-pokemon">
            <input
              type="text"
              placeholder="🔍 Buscar por nombre o ID..."
              [(ngModel)]="searchQuery"
              (ngModelChange)="filterPokemon()"
              class="search-input"
            />
          </div>
          <button 
            class="filter-toggle-btn" 
            (click)="toggleFilters()"
            [class.active]="showFilters"
          >
            🎛️ Filtros
          </button>
        </div>
      </header>

      <!-- Panel de Filtros -->
      <div class="filters-panel" [class.show]="showFilters">
        <div class="filters-content">
          <div class="filter-group">
            <label>Filtrar por Tipo:</label>
            <div class="filter-chips">
              <button
                *ngFor="let type of allTypes"
                class="filter-chip"
                [class.active]="selectedTypes.includes(type)"
                (click)="toggleTypeFilter(type)"
              >
                {{ type }}
              </button>
            </div>
          </div>

          <div class="filter-group">
            <label>Filtrar por Habilidad:</label>
            <select [(ngModel)]="selectedAbility" (ngModelChange)="filterPokemon()" class="filter-select">
              <option value="">Todas las habilidades</option>
              <option *ngFor="let ability of allAbilities" [value]="ability">{{ ability }}</option>
            </select>
          </div>

          <div class="filter-group stats-filter">
            <label>Filtrar por Estadísticas:</label>
            <div class="stats-range">
              <div class="stat-range-item">
                <label>HP: {{ statFilters.hp.min }} - {{ statFilters.hp.max }}</label>
                <input type="range" [(ngModel)]="statFilters.hp.min" min="0" max="150" (ngModelChange)="filterPokemon()" />
                <input type="range" [(ngModel)]="statFilters.hp.max" min="0" max="150" (ngModelChange)="filterPokemon()" />
              </div>
              <div class="stat-range-item">
                <label>Ataque: {{ statFilters.attack.min }} - {{ statFilters.attack.max }}</label>
                <input type="range" [(ngModel)]="statFilters.attack.min" min="0" max="150" (ngModelChange)="filterPokemon()" />
                <input type="range" [(ngModel)]="statFilters.attack.max" min="0" max="150" (ngModelChange)="filterPokemon()" />
              </div>
            </div>
          </div>

          <button class="clear-filters-btn" (click)="clearFilters()">Limpiar Filtros</button>
        </div>
      </div>
      
      <div *ngIf="error" class="error-message">{{ error }}</div>
      <div *ngIf="isLoading && pokemonList.length === 0" class="loading">
        <div class="spinner"></div>
        <p>Cargando Pokémon...</p>
      </div>
      
      <div class="pokemon-content">
        <div 
          class="pokemon-grid" 
          #pokemonGrid
          *ngIf="!isLoading && filteredPokemon.length > 0"
          (scroll)="onScroll($event)"
        >
          <div
            *ngFor="let pokemon of displayedPokemon"
            class="pokemon-card"
            [class.selected]="selectedPokemon?.id === pokemon.id"
            (click)="selectPokemon(pokemon.url)"
          >
            <div class="pokemon-card-inner">
              <div class="pokemon-image-wrapper">
                <img 
                  *ngIf="pokemon.sprites?.front_default"
                  [src]="pokemon.sprites?.front_default || ''" 
                  [alt]="pokemon.name"
                  class="pokemon-card-image"
                />
                <div class="pokemon-number">#{{ pokemon.id || '?' }}</div>
              </div>
              <div class="pokemon-info">
                <h3>{{ pokemon.name | titlecase }}</h3>
                <div class="pokemon-types" *ngIf="pokemon.types">
                  <span
                    *ngFor="let type of pokemon.types"
                    class="type-badge-small"
                    [class]="'type-' + type.type.name"
                  >
                    {{ type.type.name }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div *ngIf="isLoadingMore" class="loading-more">
          <div class="spinner-small"></div>
          <p>Cargando más Pokémon...</p>
        </div>

        <div *ngIf="filteredPokemon.length === 0 && !isLoading" class="no-results">
          <p>🔍 No se encontraron Pokémon con los filtros seleccionados</p>
        </div>

        <!-- Indicador de carga del detalle -->
        <div *ngIf="isLoadingDetail" class="pokemon-detail-loading">
          <div class="spinner-small"></div>
          <p>Cargando detalles...</p>
        </div>

        <div *ngIf="selectedPokemon && !isLoadingDetail" class="pokemon-detail">
          <button class="close-detail" (click)="closeDetail()">✕</button>
          <div class="detail-header">
            <h3>{{ selectedPokemon.name | titlecase }}</h3>
            <span class="pokemon-id">#{{ selectedPokemon.id }}</span>
          </div>
          
          <div class="pokemon-image-container">
            <img 
              [src]="selectedPokemon.sprites.other?.['official-artwork']?.front_default || selectedPokemon.sprites.front_default" 
              [alt]="selectedPokemon.name"
              class="pokemon-image"
            />
          </div>

          <div class="pokemon-info-detail">
            <div class="info-row">
              <div class="info-item">
                <span class="info-label">Altura</span>
                <span class="info-value">{{ (selectedPokemon.height / 10) | number:'1.1-1' }} m</span>
              </div>
              <div class="info-item">
                <span class="info-label">Peso</span>
                <span class="info-value">{{ (selectedPokemon.weight / 10) | number:'1.1-1' }} kg</span>
              </div>
            </div>

            <div class="types">
              <span
                *ngFor="let type of selectedPokemon.types"
                class="type-badge"
                [class]="'type-' + type.type.name"
              >
                {{ type.type.name }}
              </span>
            </div>

            <div class="abilities-section">
              <h4>Habilidades</h4>
              <div class="abilities-list">
                <span
                  *ngFor="let ability of selectedPokemon.abilities"
                  class="ability-badge"
                  [class.hidden]="ability.is_hidden"
                >
                  {{ ability.ability.name }}
                  <span *ngIf="ability.is_hidden" class="hidden-badge">(Oculta)</span>
                </span>
              </div>
            </div>

            <div class="stats-section">
              <h4>Estadísticas Base</h4>
              <div class="stats-list">
                <div *ngFor="let stat of selectedPokemon.stats" class="stat-item">
                  <div class="stat-header">
                    <span class="stat-name">{{ getStatName(stat.stat.name) }}</span>
                    <span class="stat-value">{{ stat.base_stat }}</span>
                  </div>
                  <div class="stat-bar">
                    <div 
                      class="stat-bar-fill" 
                      [style.width.%]="(stat.base_stat / 255) * 100"
                      [style.background]="getStatColor(stat.stat.name)"
                    ></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styleUrls: ['./pokemon.component.scss'],
})
export class PokemonComponent implements OnInit, AfterViewInit {
  @ViewChild('pokemonGrid') pokemonGrid?: ElementRef<HTMLElement>;
  
  pokemonList: Pokemon[] = [];
  filteredPokemon: Pokemon[] = [];
  displayedPokemon: Pokemon[] = [];
  selectedPokemon: PokemonDetail | null = null;
  isLoading = false;
  isLoadingMore = false;
  isLoadingDetail = false; // Estado separado para la carga del detalle
  error: string | null = null;
  searchQuery = '';
  showFilters = false;
  selectedTypes: string[] = [];
  selectedAbility = '';
  allTypes: string[] = ['normal', 'fire', 'water', 'electric', 'grass', 'ice', 'fighting', 'poison', 'ground', 'flying', 'psychic', 'bug', 'rock', 'ghost', 'dragon', 'dark', 'steel', 'fairy'];
  allAbilities: string[] = [];
  statFilters = {
    hp: { min: 0, max: 150 },
    attack: { min: 0, max: 150 },
    defense: { min: 0, max: 150 },
    speed: { min: 0, max: 150 }
  };
  
  private batchSize = 50; // Pokémon por lote (aumentado para cargar más rápido)
  private displayBatchSize = 50; // Pokémon mostrados inicialmente
  private currentDisplayCount = 0;
  private allPokemonUrls: Pokemon[] = [];

  constructor(
    private http: HttpClient,
    public themeService: ThemeService
  ) {}

  toggleFilters(): void {
    this.showFilters = !this.showFilters;
  }

  toggleTypeFilter(type: string): void {
    const index = this.selectedTypes.indexOf(type);
    if (index > -1) {
      this.selectedTypes.splice(index, 1);
    } else {
      this.selectedTypes.push(type);
    }
    this.filterPokemon();
  }

  clearFilters(): void {
    this.searchQuery = '';
    this.selectedTypes = [];
    this.selectedAbility = '';
    this.statFilters = {
      hp: { min: 0, max: 150 },
      attack: { min: 0, max: 150 },
      defense: { min: 0, max: 150 },
      speed: { min: 0, max: 150 }
    };
    this.filterPokemon();
  }

  closeDetail(): void {
    this.selectedPokemon = null;
  }

  getStatName(statName: string): string {
    const names: { [key: string]: string } = {
      'hp': 'HP',
      'attack': 'Ataque',
      'defense': 'Defensa',
      'special-attack': 'At. Especial',
      'special-defense': 'Def. Especial',
      'speed': 'Velocidad'
    };
    return names[statName] || statName;
  }

  getStatColor(statName: string): string {
    const colors: { [key: string]: string } = {
      'hp': 'linear-gradient(90deg, #ff6b6b, #ee5a5a)',
      'attack': 'linear-gradient(90deg, #feca57, #ff9ff3)',
      'defense': 'linear-gradient(90deg, #48dbfb, #0abde3)',
      'special-attack': 'linear-gradient(90deg, #ff9ff3, #f368e0)',
      'special-defense': 'linear-gradient(90deg, #54a0ff, #2e86de)',
      'speed': 'linear-gradient(90deg, #feca57, #ff9f43)'
    };
    return colors[statName] || 'linear-gradient(90deg, var(--primary-color), var(--primary-color-light))';
  }

  ngOnInit(): void {
    this.loadPokemonList();
  }

  ngAfterViewInit(): void {
    // Esperar a que la vista esté lista
    setTimeout(() => {
      this.loadInitialBatch();
    }, 100);
  }

  loadPokemonList(): void {
    this.isLoading = true;
    this.error = null;
    // Sin headers personalizados - dejar que el navegador maneje el caché
    this.http
      .get<{ results: Pokemon[]; next?: string }>('https://pokeapi.co/api/v2/pokemon?limit=1000')
      .subscribe({
        next: (data) => {
          this.allPokemonUrls = data.results;
          this.isLoading = false;
          // Cargar primer lote inmediatamente
          const urlsToLoad = this.allPokemonUrls.slice(0, this.displayBatchSize);
          this.loadPokemonBatch(urlsToLoad, true);
        },
        error: () => {
          this.error = 'Error al cargar los Pokémon';
          this.isLoading = false;
        },
      });
  }

  loadInitialBatch(): void {
    // Este método se llama desde ngAfterViewInit si es necesario
    if (this.pokemonList.length === 0 && this.allPokemonUrls.length > 0) {
      const urlsToLoad = this.allPokemonUrls.slice(0, this.displayBatchSize);
      this.loadPokemonBatch(urlsToLoad, true);
    }
  }

  loadPokemonBatch(urls: Pokemon[], isInitial = false): void {
    if (isInitial) {
      this.isLoading = true;
    } else {
      this.isLoadingMore = true;
    }

    // Cargar en lotes paralelos para mejorar performance
    // Sin headers personalizados - dejar que el navegador maneje el caché naturalmente
    const batchPromises: Observable<PokemonDetail>[] = [];
    
    for (const pokemon of urls) {
      batchPromises.push(this.http.get<PokemonDetail>(pokemon.url));
    }

    forkJoin(batchPromises).subscribe({
      next: (details) => {
        const abilitiesSet = new Set<string>();
        const newPokemon: Pokemon[] = [];

        details.forEach((detail, index) => {
          if (detail) {
            // Recopilar habilidades únicas
            detail.abilities.forEach(ab => {
              abilitiesSet.add(ab.ability.name);
            });

            newPokemon.push({
              ...urls[index],
              id: detail.id,
              types: detail.types,
              abilities: detail.abilities.map(a => ({ ability: { name: a.ability.name } })),
              stats: detail.stats,
              sprites: detail.sprites,
              height: detail.height,
              weight: detail.weight,
            } as any);
          }
        });

        this.pokemonList.push(...newPokemon);
        
        // Actualizar habilidades únicas
        newPokemon.forEach(p => {
          if (p.abilities) {
            p.abilities.forEach(a => abilitiesSet.add(a.ability.name));
          }
        });
        this.allAbilities = Array.from(abilitiesSet).sort();

        // Actualizar filtros y vista
        this.filteredPokemon = this.pokemonList;
        this.updateDisplayedPokemon();

        this.isLoading = false;
        this.isLoadingMore = false;
      },
      error: () => {
        this.error = 'Error al cargar los Pokémon';
        this.isLoading = false;
        this.isLoadingMore = false;
      },
    });
  }

  onScroll(event: Event): void {
    const element = event.target as HTMLElement;
    if (!element) return;

    const scrollPosition = element.scrollTop + element.clientHeight;
    const scrollHeight = element.scrollHeight;
    const threshold = 300; // Cargar cuando esté a 300px del final

    // Cargar más Pokémon si se acerca al final
    if (scrollHeight - scrollPosition < threshold && !this.isLoadingMore && !this.isLoading) {
      const remainingUrls = this.allPokemonUrls.slice(this.pokemonList.length);
      
      if (remainingUrls.length > 0) {
        const nextBatch = remainingUrls.slice(0, this.batchSize);
        this.loadPokemonBatch(nextBatch, false);
      }
    }

    // Actualizar vista con todos los Pokémon disponibles
    this.updateDisplayedPokemonOnScroll();
  }

  updateDisplayedPokemonOnScroll(): void {
    // Mostrar todos los Pokémon filtrados cuando hay scroll
    // No limitar la cantidad mostrada
    this.displayedPokemon = [...this.filteredPokemon];
    this.currentDisplayCount = this.filteredPokemon.length;
  }

  updateDisplayedPokemon(): void {
    // Mostrar todos los Pokémon disponibles inmediatamente
    this.displayedPokemon = [...this.filteredPokemon];
    this.currentDisplayCount = this.filteredPokemon.length;
  }

  filterPokemon(): void {
    let filtered = [...this.pokemonList];

    // Filtro por búsqueda
    if (this.searchQuery) {
      const query = this.searchQuery.toLowerCase();
      filtered = filtered.filter((p) =>
        p.name.toLowerCase().includes(query) ||
        (p.id && p.id.toString().includes(query))
      );
    }

    // Filtro por tipos
    if (this.selectedTypes.length > 0) {
      filtered = filtered.filter((p) =>
        p.types?.some(t => this.selectedTypes.includes(t.type.name))
      );
    }

    // Filtro por habilidad
    if (this.selectedAbility) {
      filtered = filtered.filter((p) =>
        p.abilities?.some(a => a.ability.name === this.selectedAbility)
      );
    }

    // Filtro por estadísticas
    filtered = filtered.filter((p) => {
      if (!p.stats) return true;
      
      const hpStat = p.stats.find(s => s.stat.name === 'hp');
      const attackStat = p.stats.find(s => s.stat.name === 'attack');
      
      const hpMatch = !hpStat || (hpStat.base_stat >= this.statFilters.hp.min && hpStat.base_stat <= this.statFilters.hp.max);
      const attackMatch = !attackStat || (attackStat.base_stat >= this.statFilters.attack.min && attackStat.base_stat <= this.statFilters.attack.max);
      
      return hpMatch && attackMatch;
    });

    this.filteredPokemon = filtered;
    this.updateDisplayedPokemon();
  }

  selectPokemon(url: string): void {
    this.error = null;
    
    // Buscar si ya tenemos los datos del Pokémon en la lista cargada
    const pokemonId = url.split('/').filter(Boolean).pop();
    const existingPokemon = this.pokemonList.find(p => p.id?.toString() === pokemonId);
    
    if (existingPokemon && existingPokemon.stats && existingPokemon.abilities) {
      // Si ya tenemos todos los datos, construir el objeto PokemonDetail directamente
      this.selectedPokemon = {
        id: existingPokemon.id!,
        name: existingPokemon.name,
        sprites: existingPokemon.sprites || { front_default: '' },
        types: existingPokemon.types || [],
        abilities: existingPokemon.abilities.map(a => ({
          ability: a.ability,
          is_hidden: false
        })),
        stats: existingPokemon.stats,
        height: existingPokemon.height || 0,
        weight: existingPokemon.weight || 0,
      } as PokemonDetail;
      return; // Salir sin hacer petición HTTP
    }
    
    // Si no tenemos los datos completos, hacer petición HTTP
    this.isLoadingDetail = true;
    this.http.get<PokemonDetail>(url).subscribe({
      next: (data) => {
        this.selectedPokemon = data;
        this.isLoadingDetail = false;
      },
      error: () => {
        this.error = 'Error al cargar el detalle del Pokémon';
        this.isLoadingDetail = false;
      },
    });
  }
}
