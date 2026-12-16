import { Transform } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

const trim = ({ value }) => (typeof value === 'string' ? value.trim() : value);

const toIntKeepEmpty = ({ value }) => {
  if (value === undefined || value === null) return value;
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (trimmed === '') return '';
    return Number(trimmed);
  }
  return value;
};

export class UpdateBookDto {
  @IsOptional()
  @Transform(trim)
  @IsString({ message: 'Judul buku harus berupa teks' })
  @IsNotEmpty({ message: 'Judul buku wajib diisi' })
  @MaxLength(200, { message: 'Judul buku maksimal 200 karakter' })
  judul;

  @IsOptional()
  @Transform(trim)
  @IsString({ message: 'Penulis harus berupa teks' })
  @IsNotEmpty({ message: 'Penulis wajib diisi' })
  @MaxLength(150, { message: 'Penulis maksimal 150 karakter' })
  penulis;

  @IsOptional()
  @Transform(trim)
  @IsString({ message: 'Penerbit harus berupa teks' })
  @IsNotEmpty({ message: 'Penerbit wajib diisi' })
  @MaxLength(150, { message: 'Penerbit maksimal 150 karakter' })
  penerbit;

  @IsOptional()
  @Transform(toIntKeepEmpty)
  @Max(2100, { message: 'Tahun terbit maksimal 2100' })
  @Min(1000, { message: 'Tahun terbit minimal 1000' })
  @IsInt({ message: 'Tahun terbit harus berupa angka.' })
  @IsNotEmpty({ message: 'Tahun terbit wajib diisi' })
  tahun_terbit;

  @IsOptional()
  @Transform(toIntKeepEmpty)
  @Min(0, { message: 'Stok tidak boleh kurang dari 0.' })
  @IsInt({ message: 'Stok harus berupa angka.' })
  @IsNotEmpty({ message: 'Stok wajib diisi' })
  stok;

  // Dikirim ReactJS saat mengubah buku dengan FormData (method spoofing)
  @IsOptional()
  @IsIn(['PATCH'])
  _method;

  // Opsional bernilai '1' jika sampul lama ingin dihapus
  @IsOptional()
  @IsIn(['0', '1'])
  remove_cover;
}
