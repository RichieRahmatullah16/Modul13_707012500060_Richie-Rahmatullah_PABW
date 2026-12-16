import { Transform } from 'class-transformer';
import { IsInt, IsNotEmpty, IsString, Max, MaxLength, Min } from 'class-validator';

const trim = ({ value }) => (typeof value === 'string' ? value.trim() : value);

const toInt = ({ value }) => {
  if (value === undefined || value === null) return undefined;
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (trimmed === '') return undefined;
    return Number(trimmed);
  }
  return value;
};

export class CreateBookDto {
  @Transform(trim)
  @IsString({ message: 'Judul buku harus berupa teks' })
  @IsNotEmpty({ message: 'Judul buku wajib diisi' })
  @MaxLength(200, { message: 'Judul buku maksimal 200 karakter' })
  judul;

  @Transform(trim)
  @IsString({ message: 'Penulis harus berupa teks' })
  @IsNotEmpty({ message: 'Penulis wajib diisi' })
  @MaxLength(150, { message: 'Penulis maksimal 150 karakter' })
  penulis;

  @Transform(trim)
  @IsString({ message: 'Penerbit harus berupa teks' })
  @IsNotEmpty({ message: 'Penerbit wajib diisi' })
  @MaxLength(150, { message: 'Penerbit maksimal 150 karakter' })
  penerbit;

  @Transform(toInt)
  @Max(2100, { message: 'Tahun terbit maksimal 2100' })
  @Min(1000, { message: 'Tahun terbit minimal 1000' })
  @IsInt({ message: 'Tahun terbit harus berupa angka.' })
  @IsNotEmpty({ message: 'Tahun terbit wajib diisi' })
  tahun_terbit;

  @Transform(toInt)
  @Min(0, { message: 'Stok tidak boleh kurang dari 0.' })
  @IsInt({ message: 'Stok harus berupa angka.' })
  @IsNotEmpty({ message: 'Stok wajib diisi' })
  stok;
}
