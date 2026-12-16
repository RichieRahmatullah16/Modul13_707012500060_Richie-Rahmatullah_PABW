import { Transform } from 'class-transformer';
import {
  IsDateString,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  Min,
} from 'class-validator';

const trim = ({ value }) => (typeof value === 'string' ? value.trim() : value);

const emptyToNull = ({ value }) => {
  if (value === undefined || value === null) return value;
  if (typeof value === 'string') {
    const trimmed = value.trim();
    return trimmed === '' ? null : trimmed;
  }
  return value;
};

const toIntKeepEmpty = ({ value }) => {
  if (value === undefined || value === null) return value;
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (trimmed === '') return '';
    return Number(trimmed);
  }
  return value;
};

export class UpdateLoanDto {
  @IsOptional()
  @Transform(toIntKeepEmpty)
  @Min(1, { message: 'Buku harus berupa angka ID yang valid' })
  @IsInt({ message: 'Buku harus berupa angka ID yang valid' })
  @IsNotEmpty({ message: 'Buku wajib dipilih' })
  book_id;

  @IsOptional()
  @Transform(trim)
  @IsDateString({}, { message: 'Format tanggal pinjam tidak valid (YYYY-MM-DD)' })
  @IsNotEmpty({ message: 'Tanggal pinjam wajib diisi' })
  tanggal_pinjam;

  @IsOptional()
  @Transform(emptyToNull)
  @IsDateString({}, { message: 'Format tanggal kembali tidak valid (YYYY-MM-DD)' })
  tanggal_kembali;

  @IsOptional()
  @IsIn(['Dipinjam', 'Dikembalikan'], {
    message: 'Status harus Dipinjam atau Dikembalikan',
  })
  @IsNotEmpty({ message: 'Status peminjaman wajib diisi' })
  status;
}
