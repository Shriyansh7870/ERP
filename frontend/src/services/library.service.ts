import api from "./api";

export const libraryService = {
  async getBooks(params?: any) {
    const { data } = await api.get("/library/books", { params });
    return data;
  },
  async getBookById(id: string) {
    const { data } = await api.get(`/library/books/${id}`);
    return data;
  },
  async createBook(bookData: any) {
    const { data } = await api.post("/library/books", bookData);
    return data;
  },
  async updateBook(id: string, bookData: any) {
    const { data } = await api.put(`/library/books/${id}`, bookData);
    return data;
  },
  async deleteBook(id: string) {
    const { data } = await api.delete(`/library/books/${id}`);
    return data;
  },
  async getIssues(params?: any) {
    const { data } = await api.get("/library/issues", { params });
    return data;
  },
  async issueBook(issueData: any) {
    const { data } = await api.post("/library/issues", issueData);
    return data;
  },
  async returnBook(id: string) {
    const { data } = await api.patch(`/library/issues/${id}/return`);
    return data;
  },
};
