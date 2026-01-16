import { Component, OnInit, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Task, ScheduledCall } from '../../core/models/task.model';
import { ThemeService } from '../../core/services/theme.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-tasks',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="tasks-container">
      <header class="tasks-header">
        <div class="header-left">
          <h1>Team tasks manager</h1>
          <div class="search-bar">
            <input
              type="text"
              placeholder="Archive tasks"
              [(ngModel)]="searchQuery"
              class="search-input"
            />
            <span class="search-icon">🔍</span>
          </div>
          <button class="filter-btn">⚙️</button>
        </div>
        <div class="header-right">
          <button class="btn-new-task" (click)="openNewTaskModal()">
            New task +
          </button>
          <div class="user-profile-container">
            <div class="user-profile" (click)="toggleUserMenu()" [class.active]="userMenuOpen">
              <div class="avatar">RF</div>
              <span>Robert Fox</span>
              <span class="dropdown-arrow">▼</span>
            </div>
            <div class="user-menu" [class.show]="userMenuOpen">
              <button class="menu-item" (click)="logout()">
                <span class="menu-icon">🚪</span>
                <span>Cerrar Sesión</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <div class="kanban-container">
        <div class="kanban-board">
          <div 
            class="kanban-column" 
            *ngFor="let column of columns"
            (dragover)="onDragOver($event)"
            (drop)="onDrop($event, column.id)"
            (dragenter)="onDragEnter($event)"
            (dragleave)="onDragLeave($event)"
          >
            <div class="column-header">
              <h2>{{ column.title }}</h2>
              <button class="btn-add-task" (click)="addTaskToColumn(column.id)">
                +
              </button>
            </div>
            <div class="tasks-list">
              <div
                *ngFor="let task of getTasksByStatus(column.id)"
                class="task-card"
                [class]="'priority-' + task.priority"
                [draggable]="true"
                (dragstart)="onDragStart($event, task)"
                (dragend)="onDragEnd($event)"
                (click)="editTask(task)"
              >
                <div class="task-header">
                  <div class="task-indicator"></div>
                  <button class="btn-task-action" (click)="editTask(task); $event.stopPropagation()" title="Opciones">
                    ⋯
                  </button>
                </div>
                <h3 class="card-title">{{ task.title }}</h3>
                <div class="task-meta">
                  <span class="task-date">📅 {{ formatDate(task.dueDate) }}</span>
                </div>
                <div class="task-progress">
                  <span class="progress-text">{{ task.progress }}%</span>
                  <div class="progress-bar">
                    <div
                      class="progress-fill"
                      [style.width.%]="task.progress"
                    ></div>
                  </div>
                  <div class="task-assignees">
                    <div
                      *ngFor="let assignee of task.assignees; let i = index"
                      class="assignee-avatar"
                      [title]="assignee"
                      [style.margin-left.px]="i === 0 ? 0 : -8"
                    >
                      {{ assignee.substring(0, 2).toUpperCase() }}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <aside class="scheduled-calls">
          <h2>Scheduled calls</h2>
          <div class="calls-list">
            <div *ngFor="let group of groupedCalls" class="call-group">
              <h3 class="call-date">{{ group.date }}</h3>
              <div
                *ngFor="let call of group.calls"
                class="call-card"
              >
                <div class="call-icon">▶</div>
                <div class="call-info">
                  <h4>{{ call.title }}</h4>
                  <span class="call-time">{{ call.time }}</span>
                </div>
                <button class="btn-join" *ngIf="call.hasJoinButton">
                  Join Call 📹
                </button>
                <button class="btn-menu">⋯</button>
              </div>
              <div *ngIf="group.calls.length === 0" class="no-calls">
                No scheduled calls
              </div>
            </div>
          </div>
          <button class="btn-see-all">See all</button>
        </aside>
      </div>

      <!-- Modal de edición/creación -->
      <div class="modal-overlay" *ngIf="showModal" (click)="closeModal()">
        <div class="modal-content" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h2>{{ editingTask ? 'Editar Tarea' : 'Nueva Tarea' }}</h2>
            <button class="btn-close" (click)="closeModal()">✕</button>
          </div>
          <form (ngSubmit)="saveTask()" class="modal-form">
            <div class="form-group">
              <label>Título</label>
              <input type="text" [(ngModel)]="taskForm.title" name="title" required />
            </div>
            <div class="form-group">
              <label>Estado</label>
              <select [(ngModel)]="taskForm.status" name="status">
                <option value="todo">To Do</option>
                <option value="inwork">In Work</option>
                <option value="done">Done</option>
              </select>
            </div>
            <div class="form-group">
              <label>Prioridad</label>
              <select [(ngModel)]="taskForm.priority" name="priority">
                <option value="low">Baja</option>
                <option value="medium">Media</option>
                <option value="high">Alta</option>
              </select>
            </div>
            <div class="form-group">
              <label>Fecha de vencimiento</label>
              <input type="date" [(ngModel)]="taskForm.dueDate" name="dueDate" required />
            </div>
            <div class="form-group">
              <label>Progreso (%)</label>
              <input type="number" [(ngModel)]="taskForm.progress" name="progress" min="0" max="100" />
            </div>
            <div class="form-actions">
              <button type="button" class="btn-cancel" (click)="closeModal()">Cancelar</button>
              <button type="submit" class="btn-save">Guardar</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `,
  styleUrls: ['./tasks.component.scss'],
})
export class TasksComponent implements OnInit {
  searchQuery = '';
  tasks: Task[] = [];
  calls: ScheduledCall[] = [];
  groupedCalls: Array<{ date: string; calls: ScheduledCall[] }> = [];
  showModal = false;
  editingTask: Task | null = null;
  draggedTask: Task | null = null;
  draggedOverColumn: string | null = null;
  userMenuOpen = false;

  taskForm = {
    title: '',
    status: 'todo' as 'todo' | 'inwork' | 'done',
    priority: 'medium' as 'low' | 'medium' | 'high',
    dueDate: new Date().toISOString().split('T')[0],
    progress: 0,
  };

  columns = [
    { id: 'todo', title: 'To Do' },
    { id: 'inwork', title: 'In Work' },
    { id: 'done', title: 'Done' },
  ];

  constructor(
    public themeService: ThemeService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadTasks();
    this.loadScheduledCalls();
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    if (!target.closest('.user-profile-container')) {
      this.userMenuOpen = false;
    }
  }

  toggleUserMenu(): void {
    this.userMenuOpen = !this.userMenuOpen;
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  loadTasks(): void {
    this.tasks = [
      {
        id: '1',
        title: 'Create wireframes for landing',
        status: 'todo',
        priority: 'high',
        dueDate: new Date('2025-11-15'),
        progress: 10,
        assignees: ['John Doe', 'Jane Smith'],
      },
      {
        id: '2',
        title: 'Design user interface',
        status: 'todo',
        priority: 'medium',
        dueDate: new Date('2025-11-20'),
        progress: 0,
        assignees: ['Jane Smith'],
      },
      {
        id: '3',
        title: 'Implement authentication',
        status: 'inwork',
        priority: 'high',
        dueDate: new Date('2025-11-10'),
        progress: 34,
        assignees: ['Robert Fox', 'John Doe'],
      },
      {
        id: '4',
        title: 'Write unit tests',
        status: 'inwork',
        priority: 'medium',
        dueDate: new Date('2025-11-12'),
        progress: 50,
        assignees: ['Jane Smith'],
      },
      {
        id: '5',
        title: 'Define design-dev handoff',
        status: 'done',
        priority: 'low',
        dueDate: new Date('2025-10-25'),
        progress: 100,
        assignees: ['Robert Fox'],
      },
    ];
  }

  loadScheduledCalls(): void {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dayAfter = new Date(tomorrow);
    dayAfter.setDate(dayAfter.getDate() + 1);

    this.calls = [
      {
        id: '1',
        title: 'Meeting with PM',
        time: '7:30 - 8:00 am',
        date: today,
        hasJoinButton: true,
      },
      {
        id: '2',
        title: 'Design review',
        time: '10:00 - 11:00 am',
        date: today,
        hasJoinButton: true,
      },
      {
        id: '3',
        title: 'Sprint planning',
        time: '2:00 - 3:30 pm',
        date: tomorrow,
      },
      {
        id: '4',
        title: 'Team standup',
        time: '9:00 - 9:15 am',
        date: dayAfter,
      },
    ];

    this.groupCalls();
  }

  groupCalls(): void {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const groups: Map<string, ScheduledCall[]> = new Map();

    this.calls.forEach((call) => {
      const callDate = new Date(call.date);
      callDate.setHours(0, 0, 0, 0);

      let dateLabel = '';
      if (callDate.getTime() === today.getTime()) {
        dateLabel = 'Today';
      } else {
        dateLabel = callDate.toLocaleDateString('en-US', {
          month: 'long',
          day: 'numeric',
        });
      }

      if (!groups.has(dateLabel)) {
        groups.set(dateLabel, []);
      }
      groups.get(dateLabel)!.push(call);
    });

    this.groupedCalls = Array.from(groups.entries()).map(([date, calls]) => ({
      date,
      calls,
    }));
  }

  getTasksByStatus(status: string): Task[] {
    return this.tasks.filter(
      (task) => task.status === status && this.matchesSearch(task)
    );
  }

  matchesSearch(task: Task): boolean {
    if (!this.searchQuery) return true;
    return task.title.toLowerCase().includes(this.searchQuery.toLowerCase());
  }

  formatDate(date: Date): string {
    return date.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  }

  addTaskToColumn(columnId: string): void {
    this.taskForm = {
      title: '',
      status: columnId as 'todo' | 'inwork' | 'done',
      priority: 'medium',
      dueDate: new Date().toISOString().split('T')[0],
      progress: 0,
    };
    this.editingTask = null;
    this.showModal = true;
  }

  openNewTaskModal(): void {
    this.addTaskToColumn('todo');
  }

  editTask(task: Task): void {
    this.editingTask = task;
    this.taskForm = {
      title: task.title,
      status: task.status,
      priority: task.priority,
      dueDate: task.dueDate.toISOString().split('T')[0],
      progress: task.progress,
    };
    this.showModal = true;
  }

  deleteTask(task: Task): void {
    if (confirm(`¿Estás seguro de eliminar la tarea "${task.title}"?`)) {
      this.tasks = this.tasks.filter((t) => t.id !== task.id);
    }
  }

  saveTask(): void {
    if (this.editingTask) {
      // Editar
      const index = this.tasks.findIndex((t) => t.id === this.editingTask!.id);
      if (index !== -1) {
        this.tasks[index] = {
          ...this.tasks[index],
          title: this.taskForm.title,
          status: this.taskForm.status,
          priority: this.taskForm.priority,
          dueDate: new Date(this.taskForm.dueDate),
          progress: this.taskForm.progress,
        };
      }
    } else {
      // Crear
      const newTask: Task = {
        id: Date.now().toString(),
        title: this.taskForm.title,
        status: this.taskForm.status,
        priority: this.taskForm.priority,
        dueDate: new Date(this.taskForm.dueDate),
        progress: this.taskForm.progress,
        assignees: [],
      };
      this.tasks.push(newTask);
    }
    this.closeModal();
  }

  closeModal(): void {
    this.showModal = false;
    this.editingTask = null;
  }

  // Drag & Drop
  onDragStart(event: DragEvent, task: Task): void {
    this.draggedTask = task;
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move';
    }
  }

  onDragEnd(event: DragEvent): void {
    this.draggedTask = null;
    this.draggedOverColumn = null;
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = 'move';
    }
  }

  onDragEnter(event: DragEvent): void {
    event.preventDefault();
    const target = event.currentTarget as HTMLElement;
    target.classList.add('drag-over');
  }

  onDragLeave(event: DragEvent): void {
    const target = event.currentTarget as HTMLElement;
    target.classList.remove('drag-over');
  }

  onDrop(event: DragEvent, columnId: string): void {
    event.preventDefault();
    const target = event.currentTarget as HTMLElement;
    target.classList.remove('drag-over');

    if (this.draggedTask) {
      this.draggedTask.status = columnId as 'todo' | 'inwork' | 'done';
      this.draggedTask = null;
    }
  }
}
