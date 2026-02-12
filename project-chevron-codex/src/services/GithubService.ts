import { Octokit } from 'octokit';

export class GithubService {
    private octokit: Octokit;

    constructor(token?: string) {
        this.octokit = new Octokit({ auth: token });
    }

    async fetchRepoTree(owner: string, repo: string): Promise<any[]> {
        try {
            const response = await this.octokit.request('GET /repos/{owner}/{repo}/git/trees/{tree_sha}?recursive=1', {
                owner,
                repo,
                tree_sha: 'master', // Defaulting to master, could be parametrized
            });
            return response.data.tree;
        } catch (error) {
            console.error('Error fetching repo tree:', error);
            throw error;
        }
    }

    async fetchFileContent(owner: string, repo: string, path: string): Promise<string> {
        try {
            const response = await this.octokit.request('GET /repos/{owner}/{repo}/contents/{path}', {
                owner,
                repo,
                path,
                ref: 'master', // Ensure we fetch from master
                mediaType: {
                    format: 'raw',
                },
            });
            // response.data is string when format is raw
            return response.data as unknown as string;
        } catch (error) {
            console.error(`Error fetching file content for ${path}:`, error);
            return '';
        }
    }
}
