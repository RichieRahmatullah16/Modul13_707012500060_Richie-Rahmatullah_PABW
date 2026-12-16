import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Loan } from '../loans/loan.entity';

@Entity('books')
export class Book {
  @PrimaryGeneratedColumn()
  id;

  @Column({ type: 'varchar', length: 200 })
  judul;

  @Column({ type: 'varchar', length: 150 })
  penulis;

  @Column({ type: 'varchar', length: 150 })
  penerbit;

  @Column({ type: 'smallint', unsigned: true })
  tahun_terbit;

  @Column({ type: 'int', unsigned: true, default: 0 })
  stok;

  // Nama asli file dan lokasi file sampul di folder uploads
  @Column({ type: 'varchar', length: 255, nullable: true })
  cover_path;

  @Column({ type: 'varchar', length: 255, nullable: true })
  cover_name;

  @CreateDateColumn()
  created_at;

  @UpdateDateColumn()
  updated_at;

  @OneToMany(() => Loan, (loan) => loan.book)
  loans;
}
