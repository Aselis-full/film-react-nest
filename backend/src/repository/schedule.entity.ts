import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Film } from './film.entity';

@Entity('schedules')
export class Schedule {
  @PrimaryGeneratedColumn('uuid')
  id: string;
  @Index()
  @Column('uuid')
  filmId: string;
  @ManyToOne(() => Film, (film) => film.schedule, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'filmId' })
  film: Film;
  @Column('text')
  daytime: string;
  @Column('integer')
  hall: number;
  @Column('integer')
  rows: number;
  @Column('integer')
  seats: number;
  @Column('double precision')
  price: number;
  @Column('simple-array', { default: '' })
  taken: string[];
}
