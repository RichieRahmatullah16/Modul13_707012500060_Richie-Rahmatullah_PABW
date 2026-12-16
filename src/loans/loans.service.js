import {
  Dependencies,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Book } from '../books/book.entity';
import { Loan } from './loan.entity';

function formatDateOnly(value) {
  if (!value) return null;
  if (value instanceof Date) {
    const year = value.getFullYear();
    const month = String(value.getMonth() + 1).padStart(2, '0');
    const day = String(value.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
  return String(value).slice(0, 10);
}

@Injectable()
@Dependencies(getRepositoryToken(Loan), getRepositoryToken(Book))
export class LoansService {
  constructor(loansRepository, booksRepository) {
    this.loansRepository = loansRepository;
    this.booksRepository = booksRepository;
  }

  toResponse(loan) {
    return {
      id: loan.id,
      book_id: loan.book_id,
      user_id: loan.user_id,
      tanggal_pinjam: formatDateOnly(loan.tanggal_pinjam),
      tanggal_kembali: formatDateOnly(loan.tanggal_kembali),
      status: loan.status,
      created_at: loan.created_at,
      updated_at: loan.updated_at,
      book: loan.book ? { id: loan.book.id, judul: loan.book.judul } : null,
    };
  }

  async ensureBookExists(bookId) {
    const numericId = Number(bookId);
    const book =
      Number.isInteger(numericId) && numericId > 0
        ? await this.booksRepository.findOne({ where: { id: numericId } })
        : null;

    if (!book) {
      throw new UnprocessableEntityException({
        message: 'Data yang dikirim tidak valid',
        errors: { book_id: ['Buku yang dipilih tidak ditemukan'] },
      });
    }
  }

  validateDateOrder(tanggalPinjam, tanggalKembali) {
    if (tanggalKembali && tanggalPinjam && tanggalKembali < tanggalPinjam) {
      throw new UnprocessableEntityException({
        message: 'Data yang dikirim tidak valid',
        errors: {
          tanggal_kembali: [
            'Tanggal kembali harus sama atau setelah tanggal pinjam',
          ],
        },
      });
    }
  }

  async findEntity(id) {
    const numericId = Number(id);
    if (!Number.isInteger(numericId) || numericId <= 0) {
      throw new NotFoundException('Peminjaman tidak ditemukan');
    }

    const loan = await this.loansRepository.findOne({
      where: { id: numericId },
      relations: { book: true },
    });

    if (!loan) throw new NotFoundException('Peminjaman tidak ditemukan');

    return loan;
  }

  async findOwnedLoan(id, userId) {
    const loan = await this.findEntity(id);

    if (loan.user_id !== Number(userId)) {
      throw new ForbiddenException(
        'Anda tidak memiliki izin untuk peminjaman ini',
      );
    }

    return loan;
  }

  async findAll(userId) {
    const loans = await this.loansRepository.find({
      where: { user_id: Number(userId) },
      relations: { book: true },
      order: { created_at: 'DESC', id: 'DESC' },
    });

    return loans.map((loan) => this.toResponse(loan));
  }

  async findOne(id, userId) {
    return this.toResponse(await this.findOwnedLoan(id, userId));
  }

  async create(data, userId) {
    await this.ensureBookExists(data.book_id);

    const tanggalPinjam = formatDateOnly(data.tanggal_pinjam);
    const tanggalKembali = formatDateOnly(data.tanggal_kembali);
    this.validateDateOrder(tanggalPinjam, tanggalKembali);

    const loan = await this.loansRepository.save(
      this.loansRepository.create({
        book_id: Number(data.book_id),
        user_id: Number(userId),
        tanggal_pinjam: tanggalPinjam,
        tanggal_kembali: tanggalKembali,
        status: data.status || 'Dipinjam',
      }),
    );

    return this.findOne(loan.id, userId);
  }

  async update(id, data, userId) {
    const loan = await this.findOwnedLoan(id, userId);

    if (data.book_id !== undefined) {
      await this.ensureBookExists(data.book_id);
      loan.book_id = Number(data.book_id);
    }

    const nextTanggalPinjam =
      data.tanggal_pinjam !== undefined
        ? formatDateOnly(data.tanggal_pinjam)
        : formatDateOnly(loan.tanggal_pinjam);
    const nextTanggalKembali =
      data.tanggal_kembali !== undefined
        ? formatDateOnly(data.tanggal_kembali)
        : formatDateOnly(loan.tanggal_kembali);

    this.validateDateOrder(nextTanggalPinjam, nextTanggalKembali);

    if (data.tanggal_pinjam !== undefined) loan.tanggal_pinjam = nextTanggalPinjam;
    if (data.tanggal_kembali !== undefined) loan.tanggal_kembali = nextTanggalKembali;
    if (data.status !== undefined) loan.status = data.status;

    await this.loansRepository.save(loan);

    return this.findOne(loan.id, userId);
  }

  async remove(id, userId) {
    const loan = await this.findOwnedLoan(id, userId);

    await this.loansRepository.remove(loan);

    return { message: 'Peminjaman berhasil dihapus' };
  }
}
