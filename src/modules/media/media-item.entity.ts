import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

@Entity('media_items')
export class MediaItem {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  key: string;

  @Column()
  name: string;

  @Column()
  url: string;

  @Column()
  type: string; // mime type

  @Column('bigint')
  size: number;

  @CreateDateColumn()
  createdAt: Date;

  @Column()
  userId: string;
}
