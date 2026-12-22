import { SOURCES } from '../config.js';
import {
	deveAtualizar,
	loadFromStorage,
	saveToStorage,
} from './storage.js';
import type { EconomicIndices } from '../types/types.js';
import { consultarWorker, endereco } from './publicacao.js';
import workerScript from './worker-string.js';
import { isNodeEnvironment } from './utils.js';

export { loadFromStorage, deveAtualizar };

export class EconomicIndicesClient {
	private currentIndices: EconomicIndices | null = null;
	private readonly isNode = isNodeEnvironment();
	private readonly url = this.isNode ? '' : endereco();
	private pendente?: Promise<EconomicIndices | null>;
	public async getIndices(): Promise<EconomicIndices | null> {
		const stored = await loadFromStorage();

		if (stored && !deveAtualizar(stored)) {
			return stored.indices; // Retorna apenas a parte EconomicIndices
		}

		return this.isNode ?
				this.fetchIndicesNode()
			:	this.fetchIndicesBrowser();
	}

	private async fetchIndicesNode(): Promise<EconomicIndices | null> {
		try {
			const indices = await this.fetchAll(this.currentIndices);
			if (indices) {
				await saveToStorage(indices);
				this.currentIndices = indices;
			}
			return indices;
		} catch (error) {
			console.error('Node fetch failed:', error);
			return null;
		}
	}

	private async fetchIndicesBrowser(): Promise<EconomicIndices | null> {
		if (!this.pendente) {
			this.pendente = consultarWorker(this.url, workerScript)
				.then(async (indices) => {
					if (indices) {
						this.currentIndices = indices;
						await saveToStorage(indices).catch(console.error);
					}
					return indices;
				})
				.finally(() => {
					this.pendente = undefined;
				});
		}
		return this.pendente;
	}
	private async fetchAll(
		previousData: EconomicIndices | null,
	): Promise<EconomicIndices> {
		const indices = {} as EconomicIndices;

		await Promise.all(
			Object.entries(SOURCES).map(async ([key, fetchFn]) => {
				const indexKey = key as keyof EconomicIndices;
				indices[indexKey] = await fetchFn(previousData?.[indexKey]);
			}),
		);

		return indices;
	}
}

export const ECONIDX = new EconomicIndicesClient();
