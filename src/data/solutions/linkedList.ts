import type { SolutionRecord } from './types'

export const LINKED_LIST_SOLUTIONS: SolutionRecord = {
  '206': {
    intuition:
      '单链表仅支持单向遍历，无法直接回溯前驱节点；若先将节点值存入数组再重建链表，会产生 O(n) 的额外空间开销。通过维护前驱指针 prev 与当前指针 curr，可以在一次顺序遍历中就地翻转每条边的指向，实现 O(n) 时间与 O(1) 空间的原地反转。',
    steps: [
      '初始化 prev = null（代表反转后新尾节点的后继）与 curr = head（指向当前待反转节点）。',
      '循环条件设为 curr != null，在修改 curr.next 之前，先用临时指针 next 保存 curr.next，防止后续链表失联。',
      '执行原地断链与重连：令 curr.next = prev，完成当前节点指向反转。',
      '双指针同步后移：先令 prev = curr，再令 curr = next，维持“prev 之前已反转、curr 及之后待反转”的循环不变量。',
      '当 curr 到达 null 时循环终止，此时 prev 指向原链表的尾节点，即反转后的新头节点，返回 prev。',
    ],
    pitfalls: [
      '未提前保存 curr.next 就直接执行 curr.next = prev，会导致原链表剩余部分无法继续访问。',
      '指针后移顺序错误（先更新 curr 再更新 prev）会导致 prev 丢失当前节点引用。',
      '空链表（head == null）或单节点链表需直接兼容，双指针迭代写法在初始条件下天然覆盖这两类边界。',
    ],
    javaCode: `class Solution {
    public ListNode reverseList(ListNode head) {
        // prev 记录已反转部分的头节点，初始为 null（即反转后的尾节点后继）
        ListNode prev = null;
        // curr 指向当前正在处理的节点，从原链表头节点出发
        ListNode curr = head;
        // 只要尚未遍历至链表末尾，持续翻转节点指向
        while (curr != null) {
            // 暂存 curr 的原后继节点，避免修改指针后链表断裂
            ListNode next = curr.next;
            // 将当前节点的 next 指向前驱节点，完成局部反转
            curr.next = prev;
            // prev 前进至当前节点，成为已反转部分的新头节点
            prev = curr;
            // curr 前进至原先暂存的后继节点，继续下一轮迭代
            curr = next;
        }
        // 循环结束时 curr 为 null，prev 恰好指向反转后的新头节点
        return prev;
    }
}`,
  },

  '146': {
    intuition:
      'LRU 缓存要求 get 与 put 均在 O(1) 时间内完成，同时满足“按 key 快速定位”和“按最近使用时间有序淘汰”两项约束。单独使用哈希表无法维护访问顺序，单独使用数组或链表则无法在 O(1) 时间内完成查找或节点迁移；因此采用“哈希表 + 带哨兵节点的双向链表”组合结构，哈希表提供 O(1) 定位，双向链表支持已知节点引用时的 O(1) 摘除与头部插入。',
    steps: [
      '定义双向链表节点 DLinkedNode，同时存储 key、value 以及 prev、next 指针；在缓存中维护虚拟头节点 head 与虚拟尾节点 tail，初始化互连以消除空指针特判。',
      '封装四个原子链表操作：addToHead（插入虚拟头之后）、removeNode（摘除指定节点）、moveToHead（先摘除再头插）以及 removeTail（摘除并返回虚拟尾之前的真实尾节点）。',
      '执行 get(key)：在哈希表中查询节点，若不存在则返回 -1；若存在则调用 moveToHead 将其标记为最近使用，并返回 node.value。',
      '执行 put(key, value)：若 key 已存在，更新 node.value 并调用 moveToHead；若不存在，新建节点写入哈希表并执行 addToHead，同时递增 size。',
      '若插入后 size > capacity，调用 removeTail 淘汰最久未使用的节点，并依据该节点保存的 key 从哈希表中删除映射，最后递减 size。',
    ],
    pitfalls: [
      '双向链表节点必须同时保存 key 而不仅是 value，否则淘汰尾部节点时无法在 O(1) 时间内从哈希表中移除对应条目。',
      'put 已存在的 key 时仅更新数值并移至表头，不能递增 size，也不应触发容量淘汰。',
      '当 capacity == 1 时，新节点插入后紧接着淘汰旧节点，若未先完成 addToHead 再判断是否超容，或哨兵指针更新顺序有误，容易导致链表闭环或空指针异常。',
    ],
    javaCode: `class LRUCache {
    // 自定义双向链表节点，保存 key 以便淘汰尾节点时同步删除哈希表记录
    private static class DLinkedNode {
        // 缓存键
        int key;
        // 缓存值
        int value;
        // 前驱节点指针
        DLinkedNode prev;
        // 后继节点指针
        DLinkedNode next;

        // 无参构造，用于初始化虚拟头尾节点
        DLinkedNode() {}

        // 有参构造，用于创建真实缓存节点
        DLinkedNode(int key, int value) {
            this.key = key;
            this.value = value;
        }
    }

    // 哈希表：实现 key 到双向链表节点引用的 O(1) 映射
    private final Map<Integer, DLinkedNode> cache = new HashMap<>();
    // 当前已存储的有效缓存数量
    private int size;
    // 缓存的最大容量上限
    private final int capacity;
    // 虚拟头节点（其后继为最近使用的节点）
    private final DLinkedNode head;
    // 虚拟尾节点（其前驱为最久未使用的节点）
    private final DLinkedNode tail;

    public LRUCache(int capacity) {
        // 初始化当前大小为 0
        this.size = 0;
        // 记录容量上限
        this.capacity = capacity;
        // 创建虚拟头节点和虚拟尾节点
        this.head = new DLinkedNode();
        this.tail = new DLinkedNode();
        // 建立虚拟头尾节点的初始双向连接
        this.head.next = this.tail;
        this.tail.prev = this.head;
    }

    public int get(int key) {
        // O(1) 查找 key 对应的链表节点
        DLinkedNode node = cache.get(key);
        // 若不存在该键，按题意返回 -1
        if (node == null) {
            return -1;
        }
        // 命中缓存后将节点移动至链表头部，更新为最近使用
        moveToHead(node);
        // 返回节点对应的缓存值
        return node.value;
    }

    public void put(int key, int value) {
        // 检查 key 是否已经存在于缓存中
        DLinkedNode node = cache.get(key);
        if (node == null) {
            // 不存在则创建新节点
            DLinkedNode newNode = new DLinkedNode(key, value);
            // 将新节点写入哈希表
            cache.put(key, newNode);
            // 将新节点插入链表头部
            addToHead(newNode);
            // 递增当前缓存条目数
            size++;
            // 若超出容量上限，淘汰最久未使用的尾节点
            if (size > capacity) {
                // 从链表中摘除真实尾节点
                DLinkedNode removed = removeTail();
                // 从哈希表中同步删除对应的键
                cache.remove(removed.key);
                // 递减当前缓存条目数
                size--;
            }
        } else {
            // 若 key 已存在，覆盖其 value 值
            node.value = value;
            // 将更新后的节点移至链表头部
            moveToHead(node);
        }
    }

    // 将指定节点插入到虚拟头节点之后
    private void addToHead(DLinkedNode node) {
        // 新节点的前驱指向虚拟头节点
        node.prev = head;
        // 新节点的后继指向原真实头节点
        node.next = head.next;
        // 原真实头节点的前驱指向新节点
        head.next.prev = node;
        // 虚拟头节点的后继指向新节点
        head.next = node;
    }

    // 将指定节点从双向链表中摘除
    private void removeNode(DLinkedNode node) {
        // 前驱节点的后继跳过当前节点
        node.prev.next = node.next;
        // 后继节点的前驱跳过当前节点
        node.next.prev = node.prev;
    }

    // 将链表中已有节点移动到头部
    private void moveToHead(DLinkedNode node) {
        // 先从原位置摘除
        removeNode(node);
        // 再插入到链表头部
        addToHead(node);
    }

    // 摘除并返回最久未使用的真实尾节点
    private DLinkedNode removeTail() {
        // 虚拟尾节点的前驱即为真实尾节点
        DLinkedNode res = tail.prev;
        // 从链表中摘除该节点
        removeNode(res);
        // 返回被摘除的节点以便调用方清理哈希表
        return res;
    }
}`,
  },

  '25': {
    intuition:
      '本题要求每 k 个节点为一组进行原地翻转，且末尾不足 k 个节点时保持原有顺序。若借助辅助栈存储每组节点，会引入 O(k) 额外空间；通过引入虚拟头节点并维护上一组尾指针 prevGroupEnd，每次先向前探测确认剩余节点不少于 k 个，再对当前长度为 k 的子区间执行原地反转并重新衔接前后边界，即可在 O(n) 时间与 O(1) 额外空间内完成。',
    steps: [
      '创建虚拟头节点 dummy 指向 head，初始化 prevGroupEnd = dummy，统一处理第一组翻转后头节点变更的问题。',
      '每轮迭代从 prevGroupEnd 出发向右移动 k 步定位当前组尾节点 tail；若中途出现 tail == null，说明剩余节点不足 k 个，直接返回 dummy.next。',
      '记录当前组头节点 groupHead = prevGroupEnd.next 与下一组起始节点 nextGroupStart = tail.next。',
      '在子区间 [groupHead, tail] 内执行标准链表反转：初始化 prev = nextGroupStart、curr = groupHead，循环直至 curr == nextGroupStart，使反转后的原组头 groupHead 自动连接到 nextGroupStart。',
      '更新组间衔接：令 prevGroupEnd.next = tail（接上反转后的新组头），并将 prevGroupEnd 推进至 groupHead（即反转后的当前组尾），进入下一轮循环。',
    ],
    pitfalls: [
      '必须先探测确认剩余节点满 k 个再开始反转，否则对末尾不足 k 个节点反转后还需二次还原。',
      '反转子区间完成后，prevGroupEnd 应移动到反转前的 groupHead（反转后位于组尾），而非移动到 tail。',
      '当 k == 1 或链表长度恰好为 k 的整数倍时，nextGroupStart 可能为 null，循环终止条件应以 curr != nextGroupStart 判定而非依赖固定计数误差。',
    ],
    javaCode: `class Solution {
    public ListNode reverseKGroup(ListNode head, int k) {
        // 引入虚拟头节点，统一首组与其他分组的前驱衔接逻辑
        ListNode dummy = new ListNode(0, head);
        // prevGroupEnd 始终指向已完成翻转的上一组尾节点
        ListNode prevGroupEnd = dummy;

        while (true) {
            // 从 prevGroupEnd 出发，向后探测第 k 个节点作为当前组尾
            ListNode tail = prevGroupEnd;
            for (int i = 0; i < k; i++) {
                // 指针后移一步
                tail = tail.next;
                // 若剩余节点不足 k 个，按题意保持原顺序并直接返回结果
                if (tail == null) {
                    return dummy.next;
                }
            }

            // 记录当前组的原始头节点（翻转后将成为当前组的尾节点）
            ListNode groupHead = prevGroupEnd.next;
            // 记录下一组的起始节点，用于界定反转终点与组后衔接
            ListNode nextGroupStart = tail.next;

            // 对区间 [groupHead, tail] 执行原地反转，prev 初值设为 nextGroupStart 以直接接好后继
            ListNode prev = nextGroupStart;
            ListNode curr = groupHead;
            while (curr != nextGroupStart) {
                // 暂存后继节点，防止断链
                ListNode next = curr.next;
                // 翻转当前节点指向
                curr.next = prev;
                // prev 前进至当前节点
                prev = curr;
                // curr 前进至下一待反转节点
                curr = next;
            }

            // 将上一组的尾节点连接到当前组反转后的新头节点 tail
            prevGroupEnd.next = tail;
            // 更新 prevGroupEnd 为当前组反转后的尾节点 groupHead，准备处理下一组
            prevGroupEnd = groupHead;
        }
    }
}`,
  },

  '21': {
    intuition:
      '将两个升序链表合并为一个新的升序链表时，若将全部节点值收集后排序再重建，时间复杂度会退化至 O((m+n)log(m+n)) 且浪费已有序信息。利用双指针分别扫描两条有序链表并配合虚拟头节点统一挂载较小节点，可将时间复杂度优化至 O(m+n) 且仅占用 O(1) 额外空间。',
    steps: [
      '创建虚拟头节点 dummy 与移动尾指针 tail = dummy，消除确定结果链表首节点时的额外分支判断。',
      '当 list1 != null && list2 != null 时，比较 list1.val 与 list2.val。',
      '将数值较小（或相等时取 list1）的节点挂载到 tail.next，并同步后移对应链表指针与 tail 指针。',
      '循环结束后至多有一条链表仍存在剩余节点，由于剩余部分本身有序，直接令 tail.next 指向非空链表即可。',
      '返回 dummy.next 作为合并后的有序链表头节点。',
    ],
    pitfalls: [
      '遗漏某条链表为空的初始边界（例如 list1 == null 或两者均为空），虚拟头节点与收尾拼接逻辑可直接规避该问题。',
      '循环中忘记将 tail 同步推进至 tail.next，会导致已合并节点被不断覆盖。',
      '循环结束后使用 while 逐个搬运剩余节点虽可行，但直接整段挂载（tail.next = list1 != null ? list1 : list2）更简洁且减少冗余遍历。',
    ],
    javaCode: `class Solution {
    public ListNode mergeTwoLists(ListNode list1, ListNode list2) {
        // 创建虚拟头节点，简化新链表头部的初始化逻辑
        ListNode dummy = new ListNode(0);
        // tail 指针始终指向已合并结果链表的最后一个节点
        ListNode tail = dummy;

        // 当两条链表均未遍历完毕时，按升序依次择小接入
        while (list1 != null && list2 != null) {
            if (list1.val <= list2.val) {
                // list1 当前节点更小或相等，接入结果链表
                tail.next = list1;
                // list1 指针后移一步
                list1 = list1.next;
            } else {
                // list2 当前节点更小，接入结果链表
                tail.next = list2;
                // list2 指针后移一步
                list2 = list2.next;
            }
            // 结果链表尾指针同步后移
            tail = tail.next;
        }

        // 将尚未遍历完的链表剩余部分直接整段挂载到结果链表末尾
        tail.next = (list1 != null) ? list1 : list2;
        // 返回跳过虚拟头节点后的真实合并链表头节点
        return dummy.next;
    }
}`,
  },

  '141': {
    intuition:
      '判断链表是否存在环时，直接解法是用哈希集合记录已访问节点，虽能在 O(n) 时间内完成判定，但需要 O(n) 额外空间。采用 Floyd 快慢指针法，令慢指针每次移动 1 步、快指针每次移动 2 步：若存在环，快指针进入环后相对于慢指针以每次 1 步的相对速度逼近，必然在有限步内相遇；若无环，快指针会率先抵达 null，从而将空间复杂度降至 O(1)。',
    steps: [
      '初始化慢指针 slow = head 与快指针 fast = head。',
      '设置循环条件为 fast != null && fast.next != null，确保 fast.next.next 不会触发空指针异常。',
      '每轮迭代先执行 slow = slow.next 与 fast = fast.next.next，再判断 slow == fast（避免初始位置重合的误判）。',
      '若在循环过程中出现 slow == fast，说明两指针在环内相遇，立即返回 true；若循环正常退出，则无环，返回 false。',
    ],
    pitfalls: [
      '循环条件若仅判断 fast != null 而漏掉 fast.next != null，在链表长度为奇数且无环时执行 fast.next.next 会抛出 NullPointerException。',
      '比较节点时必须使用引用相等（slow == fast）而非数值相等（slow.val == fast.val），不同节点可能拥有相同值。',
      '当 head == null 或仅有一个无环节点时，循环体不会执行并直接返回 false；单节点自环时首轮移动后即满足 slow == fast。',
    ],
    javaCode: `public class Solution {
    public boolean hasCycle(ListNode head) {
        // 慢指针从头节点出发，每次前进 1 步
        ListNode slow = head;
        // 快指针从头节点出发，每次前进 2 步
        ListNode fast = head;

        // 保证 fast 及其后继非空，从而安全执行两步跳跃
        while (fast != null && fast.next != null) {
            // 慢指针后移 1 步
            slow = slow.next;
            // 快指针后移 2 步
            fast = fast.next.next;
            // 若快慢指针指向同一节点引用，说明链表中存在环
            if (slow == fast) {
                return true;
            }
        }
        // 快指针率先到达链表末尾，说明链表中不存在环
        return false;
    }
}`,
  },

  '142': {
    intuition:
      '本题不仅需判断链表是否有环，还需定位入环的第一个节点。哈希表法需 O(n) 额外空间；在 Floyd 快慢指针相遇的基础上建立步数方程：设头节点到入环点距离为 x，入环点到相遇点距离为 y，相遇点回到入环点距离为 z。因快指针步数是慢指针的两倍，有 2(x + y) = x + y + n(y + z)，化简得 x = (n - 1)(y + z) + z。这意味着从头节点与相遇点分别以每次 1 步同步出发的两个指针，必然恰好在入环点首次相遇，实现 O(1) 空间定位。',
    steps: [
      '第一阶段（判环并求相遇点）：初始化 slow = head、fast = head，在 fast != null && fast.next != null 条件下分别以 1 步和 2 步推进。',
      '当 slow == fast 时记录相遇状态并退出第一阶段；若未相遇直至 fast 抵达末尾，说明无环，直接返回 null。',
      '第二阶段（定位入环节点）：初始化新指针 ptr = head，保持 slow 停留在相遇点。',
      '令 ptr 与 slow 均以每次 1 步同步推进，直至 ptr == slow，此时两者共同指向的节点即为入环第一个节点，返回 ptr。',
    ],
    pitfalls: [
      '第一阶段 fast 与 slow 必须同时从 head 出发（不能错开一步初始化），否则 2(x + y) = x + y + n(y + z) 的等式关系不再成立。',
      '不能假定慢指针一定在环内走不满一圈就相遇后直接用单次减法，但推导式 x = (n - 1)(y + z) + z 对任意正整数圈数 n >= 1 均严格成立。',
      '当入环点本身就是 head（整条链表成环）时，第二阶段初始即满足 ptr == slow，while (ptr != slow) 不执行并直接返回 head。',
    ],
    javaCode: `public class Solution {
    public ListNode detectCycle(ListNode head) {
        // 慢指针与快指针必须同步从 head 出发，保证步数倍数关系严格成立
        ListNode slow = head;
        ListNode fast = head;

        // 第一阶段：寻找快慢指针在环内的首次相遇点
        while (fast != null && fast.next != null) {
            // 慢指针走 1 步
            slow = slow.next;
            // 快指针走 2 步
            fast = fast.next.next;
            // 两指针在环内相遇，转入第二阶段定位入环节点
            if (slow == fast) {
                // ptr 从链表头节点出发，与停留在相遇点的 slow 同速推进
                ListNode ptr = head;
                // 根据 x = (n - 1)(y + z) + z，两者必然在入环点首次相遇
                while (ptr != slow) {
                    ptr = ptr.next;
                    slow = slow.next;
                }
                // 返回入环的第一个节点
                return ptr;
            }
        }
        // 快指针到达链表尾部，说明不存在环
        return null;
    }
}`,
  },

  '160': {
    intuition:
      '两条单链表相交后必然共享同一段尾部，核心难点在于相交前两者的前缀长度 a 与 b 可能不等，导致同步遍历无法对齐。使用哈希集合记录链表 A 的所有节点需 O(m) 空间；若采用双指针交替遍历策略，令 pA 遍历完 A 后转向 B、pB 遍历完 B 后转向 A，则在相交时两者均走过 a + c + b 步并在交点相遇，不相交时则均走过 a + b 步并同时到达 null，无需预先统计长度即可实现 O(m+n) 时间与 O(1) 空间。',
    steps: [
      '初始化双指针 pA = headA 与 pB = headB。',
      '当 pA != pB 时持续循环：若 pA != null 则令 pA = pA.next，否则切换至 headB；pB 同理，若非空则后移，否则切换至 headA。',
      '若两链表存在公共尾部，两指针在各自走完自身链表并切入对方链表后消除长度差，必在首个相交节点处满足 pA == pB。',
      '若两链表不相交，两指针最终同时变为 null，同样触发 pA == pB 退出循环，直接返回 pA 即可。',
    ],
    pitfalls: [
      '切换条件必须判断 pA != null（即允许指针先到达 null 再切换），若写成 pA.next != null 就在尾节点直接跳转，则两链表不相交时会陷入死循环。',
      '相交的判定依据是节点内存引用相同（pA == pB），而非节点数值 val 相等。',
      '必须保护输入链表结构不被修改，双指针交替法仅执行只读遍历，符合题意约束。',
    ],
    javaCode: `public class Solution {
    public ListNode getIntersectionNode(ListNode headA, ListNode headB) {
        // 任一链表为空时不可能相交，可直接返回 null
        if (headA == null || headB == null) {
            return null;
        }
        // 初始化双指针分别指向两条链表的头节点
        ListNode pA = headA;
        ListNode pB = headB;

        // 当两指针尚未指向同一节点（或同时指向 null）时持续推进
        while (pA != pB) {
            // pA 走完链表 A 到达 null 后，切换至链表 B 的头节点继续遍历
            pA = (pA != null) ? pA.next : headB;
            // pB 走完链表 B 到达 null 后，切换至链表 A 的头节点继续遍历
            pB = (pB != null) ? pB.next : headA;
        }
        // 相交时 pA 为首个交点，不相交时 pA 与 pB 同时为 null
        return pA;
    }
}`,
  },

  '92': {
    intuition:
      '反转指定区间 [left, right] 的难点在于需要妥善衔接反转区间之前的前驱节点与之后的后继节点，且当 left == 1 时头节点本身会发生变化。若采用先截断、再整体反转、最后重连的两次遍历写法，边界指针较多；利用虚拟头节点结合“头插法（穿针引线）”可在定位到区间前驱 pre 后，在一次遍历中逐个将后续节点迁移至 pre 之后，实现 O(n) 时间与 O(1) 空间的原地局部反转。',
    steps: [
      '创建虚拟头节点 dummy 指向 head，消除 left == 1 时需特殊更新头节点的分支。',
      '令指针 pre 从 dummy 出发向后移动 left - 1 步，使其精确停留在待反转区间的前驱节点上。',
      '令 curr = pre.next（即原第 left 个节点，在整个头插过程中 curr 始终指向同一节点并逐步后移至区间末尾）。',
      '执行 right - left 轮头插操作：每轮取 next = curr.next，依次执行 curr.next = next.next、next.next = pre.next、pre.next = next，将 next 摘除并插入到 pre 之后。',
      '循环结束后返回 dummy.next。',
    ],
    pitfalls: [
      '头插法三条指针赋值语句的顺序不可随意调换：若先改 pre.next = next 而未先令 next.next = pre.next，会造成已反转区间断链。',
      '当 left == right 时，循环次数 right - left == 0，不执行任何指针修改并保持原链表返回。',
      'pre 从 dummy 出发需要移动 left - 1 步而非 left 步，移动步数偏差一位会导致反转区间整体偏移。',
    ],
    javaCode: `class Solution {
    public ListNode reverseBetween(ListNode head, int left, int right) {
        // 引入虚拟头节点，统一处理 left == 1 时头节点发生变更的边界情况
        ListNode dummy = new ListNode(0, head);
        // pre 指针用于定位待反转区间 [left, right] 的直接前驱节点
        ListNode pre = dummy;
        // 从 dummy 出发移动 left - 1 步，使 pre 停在第 left - 1 个节点
        for (int i = 0; i < left - 1; i++) {
            pre = pre.next;
        }

        // curr 指向第 left 个节点，在后续头插过程中保持引用不变并逐步沉至区间末尾
        ListNode curr = pre.next;
        // 共需将 curr 后方的 right - left 个节点依次头插到 pre 之后
        for (int i = 0; i < right - left; i++) {
            // 取出当前待前移至区间头部的节点 next
            ListNode next = curr.next;
            // 将 next 从原位置摘除，让 curr 直接连向 next 的后继
            curr.next = next.next;
            // 将 next 的后继指向当前已反转部分的首节点
            next.next = pre.next;
            // 将 pre 的后继更新为 next，完成一次头插
            pre.next = next;
        }

        // 返回反转局部区间后的真实链表头节点
        return dummy.next;
    }
}`,
  },

  '143': {
    intuition:
      '重排链表要求将 L0 -> L1 -> ... -> Ln 重构为 L0 -> Ln -> L1 -> Ln-1 -> ... 的交错顺序，本质上需要同时从链表首尾向中间靠拢，但单链表不支持逆向遍历。若将全部节点存入数组或列表按双指针重连，虽易于实现但需 O(n) 额外空间；通过组合“快慢指针寻找中点 + 反转后半段链表 + 两段链表交错合并”三个基础操作，可将空间复杂度优化至 O(1) 且时间保持 O(n)。',
    steps: [
      '边界检查：若 head == null 或 head.next == null，无需重排直接返回。',
      '寻找中点并截断：初始化 slow = head、fast = head，在 fast.next != null && fast.next.next != null 条件下推进，使 slow 停在前半段末尾；记录 second = slow.next 并执行 slow.next = null 断开前后两段。',
      '原地反转后半段链表：对 second 执行标准双指针反转，得到逆序后的后半段头节点 revHead。',
      '交错合并两段链表：维护 p1 = head 与 p2 = revHead，当 p2 != null 时（因前半段长度始终大于等于后半段），暂存 n1 = p1.next 与 n2 = p2.next，依次令 p1.next = p2、p2.next = n1，再将 p1、p2 推进至 n1、n2。',
    ],
    pitfalls: [
      '找到中点后必须执行 slow.next = null 显式断链，否则反转后半段并与前半段交错合并时会形成环形链表导致超时或内存溢出。',
      '寻找中点时循环条件应为 fast.next != null && fast.next.next != null，以保证偶数长度时 slow 停在左中点，从而使前半段长度始终不少于后半段。',
      '交错合并时需提前同时保存 p1.next 和 p2.next，否则修改指针后会丢失后续节点引用。',
    ],
    javaCode: `class Solution {
    public void reorderList(ListNode head) {
        // 空链表或单节点链表无需重排
        if (head == null || head.next == null) {
            return;
        }

        // 第一步：利用快慢指针定位前半段的尾节点（偶数长度停在左中点）
        ListNode slow = head;
        ListNode fast = head;
        while (fast.next != null && fast.next.next != null) {
            // 慢指针前进 1 步
            slow = slow.next;
            // 快指针前进 2 步
            fast = fast.next.next;
        }

        // 切分后半段链表，并显式断开前半段尾部连接以防止合并时成环
        ListNode second = slow.next;
        slow.next = null;

        // 第二步：原地反转后半段链表
        ListNode prev = null;
        ListNode curr = second;
        while (curr != null) {
            // 暂存后继节点
            ListNode next = curr.next;
            // 翻转当前节点指向
            curr.next = prev;
            // 前后指针同步推进
            prev = curr;
            curr = next;
        }

        // 第三步：将前半段 head 与反转后的后半段 prev 交替合并
        ListNode p1 = head;
        ListNode p2 = prev;
        // 前半段长度始终 >= 后半段长度，因此以后半段耗尽作为终止条件
        while (p2 != null) {
            // 提前暂存两条链表的下一个节点
            ListNode next1 = p1.next;
            ListNode next2 = p2.next;
            // 将 p2 插入到 p1 之后
            p1.next = p2;
            // 将 p2 连接到前半段的原下一个节点
            p2.next = next1;
            // 两指针同步推进至暂存的下一位置
            p1 = next1;
            p2 = next2;
        }
    }
}`,
  },

  '23': {
    intuition:
      '合并 k 条升序链表时，若逐条顺序两两合并，前期的结果链表会被重复扫描，总时间复杂度退化为 O(kN)（N 为节点总数）。利用小顶堆（优先队列）始终维护 k 条链表当前的最小候选头节点，每次仅需 O(log k) 即可弹出全局最小节点并将其后继入堆，从而将总时间复杂度优化至 O(N log k)，空间复杂度控制在 O(k)（亦可采用分治两两归并达到同等渐近时间）。',
    steps: [
      '边界检查：若 lists == null 或 lists.length == 0，直接返回 null。',
      '构建小顶堆 PriorityQueue<ListNode>，比较器使用 Integer.compare(a.val, b.val) 避免差值溢出。',
      '遍历 lists 数组，将所有非空的链表头节点加入小顶堆。',
      '创建虚拟头节点 dummy 与尾指针 tail = dummy；当小顶堆非空时，弹出堆顶最小节点 minNode 挂载到 tail.next 并后移 tail。',
      '若 minNode.next != null，将其压入小顶堆参与后续竞争；堆空后返回 dummy.next。',
    ],
    pitfalls: [
      '输入数组 lists 中可能包含若干 null 元素（空链表），入堆前必须判空，否则 PriorityQueue.offer(null) 会抛出 NullPointerException。',
      '定义比较器时推荐使用 Integer.compare(a.val, b.val) 而非 a.val - b.val，防止极端整数取值下发生有符号整型溢出。',
      '不要在入堆时将所有节点一次性塞入堆中（会导致空间升至 O(N)、时间升至 O(N log N)），堆中同一时刻最多只保留 k 个前沿节点。',
    ],
    javaCode: `class Solution {
    public ListNode mergeKLists(ListNode[] lists) {
        // 处理空数组边界情况
        if (lists == null || lists.length == 0) {
            return null;
        }

        // 创建按节点值升序排列的小顶堆，使用 Integer.compare 避免减法溢出
        PriorityQueue<ListNode> minHeap = new PriorityQueue<>(
            (a, b) -> Integer.compare(a.val, b.val)
        );

        // 将每条非空链表的初始头节点加入小顶堆
        for (ListNode node : lists) {
            if (node != null) {
                minHeap.offer(node);
            }
        }

        // 引入虚拟头节点与尾指针构造合并后的升序链表
        ListNode dummy = new ListNode(0);
        ListNode tail = dummy;

        // 持续弹出当前 k 路前沿中的全局最小节点
        while (!minHeap.isEmpty()) {
            // 取出值最小的节点
            ListNode minNode = minHeap.poll();
            // 挂载至结果链表末尾
            tail.next = minNode;
            // 尾指针后移一步
            tail = tail.next;
            // 若该节点所在链表仍有后继节点，将其加入小顶堆继续参与比较
            if (minNode.next != null) {
                minHeap.offer(minNode.next);
            }
        }

        // 返回合并后的升序链表真实头节点
        return dummy.next;
    }
}`,
  },

  '203': {
    intuition:
      '移除单链表中所有值等于 val 的节点时，核心难点在于删除操作必须修改待删节点的前驱指针，而原头节点没有前驱；若直接操作原链表，需要对头节点（含连续多个头节点均需删除的情况）单独编写循环逻辑。引入虚拟头节点 dummy 指向 head 后，包括原头节点在内的所有节点均拥有统一的前驱节点，可在一次线性扫描中以一致逻辑完成原地删除。',
    steps: [
      '创建虚拟头节点 dummy = new ListNode(0, head)，令遍历指针 curr = dummy。',
      '循环条件设为 curr.next != null，每次检查 curr 的直接后继节点 curr.next 的值。',
      '若 curr.next.val == val，执行 curr.next = curr.next.next 跳过该节点，且此时不移动 curr，以便下一轮继续检验新的 curr.next。',
      '若 curr.next.val != val，说明后继节点保留，令 curr = curr.next 向后推进。',
      '循环结束后返回 dummy.next（注意不能返回原 head，因原 head 可能已被删除）。',
    ],
    pitfalls: [
      '删除节点后错误地立刻执行 curr = curr.next，会跳过紧邻的下一个目标节点，导致连续多个等于 val 的节点漏删。',
      '返回值误写成 head 而非 dummy.next，当原头节点被移除时会返回已被删掉的旧节点。',
      '当整条链表所有节点值均等于 val 时，dummy.next 最终变为 null，该边界由虚拟头节点逻辑自然覆盖。',
    ],
    javaCode: `class Solution {
    public ListNode removeElements(ListNode head, int val) {
        // 引入虚拟头节点，使原头节点与其他节点享有统一的删除逻辑
        ListNode dummy = new ListNode(0, head);
        // curr 始终指向待检查节点的前驱节点
        ListNode curr = dummy;

        // 只要存在后继节点，就持续检查后继是否需要移除
        while (curr.next != null) {
            if (curr.next.val == val) {
                // 移除 curr.next 节点；注意此处不移动 curr，以防新的后继值仍为 val
                curr.next = curr.next.next;
            } else {
                // 后继节点无需删除，安全推进 curr 指针
                curr = curr.next;
            }
        }

        // 返回虚拟头节点的后继，避免原头节点被删后返回无效引用
        return dummy.next;
    }
}`,
  },

  '707': {
    intuition:
      '设计自定义链表需要完整支持按索引查询、头插、尾插、按索引插入与按索引删除五类操作，难点在于各类索引越界判定以及空表与头尾位置指针维护的边界分支。通过在内部维护一个虚拟头节点 dummyHead 与实时节点计数 size，可以将头插、尾插统一复用至 addAtIndex，并用统一的“定位到索引前驱节点”模板处理增删逻辑，避免空链表与首节点特判。',
    steps: [
      '定义私有静态节点类 ListNode，并在 MyLinkedList 中维护虚拟头节点 head（值恒为 0）和链表长度 size（初始为 0）。',
      '实现 get(index)：先校验合法范围 0 <= index < size，非法则返回 -1；合法时从 head.next 出发移动 index 步返回对应节点值。',
      '实现 addAtIndex(index, val)：若 index > size 则直接返回不插入；若 index < 0 按规范修正为 0；从虚拟头节点 head 出发移动 index 步到达待插入位置的前驱 pred，插入新节点并递增 size。',
      '实现 addAtHead(val) 与 addAtTail(val)：分别直接委托给 addAtIndex(0, val) 与 addAtIndex(size, val)，保证维护 size 与指针逻辑单一来源。',
      '实现 deleteAtIndex(index)：先校验 0 <= index < size，非法则直接返回；从 head 出发移动 index 步定位前驱 pred，令 pred.next = pred.next.next 并递减 size。',
    ],
    pitfalls: [
      'addAtIndex 允许 index == size（等价于尾部追加），而 get 与 deleteAtIndex 的合法上界严格为 index < size，两者边界条件不同。',
      '增删操作后遗漏更新 size，会导致后续索引越界校验和尾插位置全部错乱。',
      '从虚拟头节点 head 出发走 index 步停在目标位置的前驱节点，而读取第 index 个元素需要多走一步（从 head.next 走 index 步，或从 head 走 index + 1 步）。',
    ],
    javaCode: `class MyLinkedList {
    // 内部单链表节点定义
    private static class ListNode {
        // 节点存储的整数值
        int val;
        // 指向下一个节点的引用
        ListNode next;

        // 构造带值的链表节点
        ListNode(int val) {
            this.val = val;
        }
    }

    // 记录链表当前有效节点个数
    private int size;
    // 虚拟头节点，不计入有效节点数，用于统一头部与中间操作
    private final ListNode head;

    public MyLinkedList() {
        // 初始化节点数量为 0
        this.size = 0;
        // 初始化虚拟头节点
        this.head = new ListNode(0);
    }

    public int get(int index) {
        // 索引越界时按题意返回 -1
        if (index < 0 || index >= size) {
            return -1;
        }
        // 从虚拟头节点出发移动 index + 1 步，定位到第 index 个真实节点
        ListNode curr = head;
        for (int i = 0; i <= index; i++) {
            curr = curr.next;
        }
        // 返回目标节点的值
        return curr.val;
    }

    public void addAtHead(int val) {
        // 复用按索引插入逻辑，在索引 0 处插入
        addAtIndex(0, val);
    }

    public void addAtTail(int val) {
        // 复用按索引插入逻辑，在索引 size 处追加
        addAtIndex(size, val);
    }

    public void addAtIndex(int index, int val) {
        // 索引大于当前链表长度时，不执行插入
        if (index > size) {
            return;
        }
        // 若索引小于 0，按规范修正为头部插入位置 0
        if (index < 0) {
            index = 0;
        }
        // 从虚拟头节点出发移动 index 步，定位插入位置的前驱节点
        ListNode pred = head;
        for (int i = 0; i < index; i++) {
            pred = pred.next;
        }
        // 创建新节点并完成断链与重连
        ListNode toAdd = new ListNode(val);
        toAdd.next = pred.next;
        pred.next = toAdd;
        // 递增有效节点计数
        size++;
    }

    public void deleteAtIndex(int index) {
        // 索引不在有效范围 [0, size - 1] 内时直接返回
        if (index < 0 || index >= size) {
            return;
        }
        // 从虚拟头节点出发移动 index 步，定位待删节点的前驱节点
        ListNode pred = head;
        for (int i = 0; i < index; i++) {
            pred = pred.next;
        }
        // 跳过待删节点，完成逻辑删除
        pred.next = pred.next.next;
        // 递减有效节点计数
        size--;
    }
}`,
  },

  '24': {
    intuition:
      '两两交换链表中的相邻节点要求在不能修改节点内部值的前提下完成指针重排。若不使用虚拟头节点，第一对节点交换后需单独维护新头节点；通过引入虚拟头节点 dummy 并令工作指针 curr 始终停留在待交换节点对的直接前驱上，每次只需按固定顺序更新三条指针即可完成一对节点交换，时间复杂度 O(n)、空间复杂度 O(1)。',
    steps: [
      '创建虚拟头节点 dummy = new ListNode(0, head)，初始化 curr = dummy。',
      '设置循环条件为 curr.next != null && curr.next.next != null，确保后续至少存在两个可交换节点。',
      '保存待交换的两个节点引用：first = curr.next 与 second = curr.next.next。',
      '按无环、不断链顺序重连三条指针：先令 first.next = second.next，再令 second.next = first，最后令 curr.next = second。',
      '将 curr 移动至交换后位于靠后位置的 first（作为下一对节点的新前驱），循环结束后返回 dummy.next。',
    ],
    pitfalls: [
      '循环条件中必须先判断 curr.next != null 再判断 curr.next.next != null；若顺序颠倒，在链表节点数为偶数时末尾会触发空指针异常。',
      '交换完成后 curr 应推进至 first（交换后处于第二个位置），而非 second，否则会陷入死循环或错位。',
      '重连指针时若未提前保存 first 与 second 引用就直接修改 curr.next，容易造成节点引用丢失。',
    ],
    javaCode: `class Solution {
    public ListNode swapPairs(ListNode head) {
        // 引入虚拟头节点，统一首对节点与后续节点对的交换逻辑
        ListNode dummy = new ListNode(0, head);
        // curr 始终指向当前待交换节点对的直接前驱节点
        ListNode curr = dummy;

        // 必须先判断 curr.next 非空再判断 curr.next.next 非空，确保剩余至少两个节点
        while (curr.next != null && curr.next.next != null) {
            // 记录待交换的第一个节点
            ListNode first = curr.next;
            // 记录待交换的第二个节点
            ListNode second = curr.next.next;

            // 步骤一：让 first 指向后续未交换链表的首节点
            first.next = second.next;
            // 步骤二：让 second 指向 first，完成对内反转
            second.next = first;
            // 步骤三：让前驱节点 curr 指向新的对首节点 second
            curr.next = second;

            // 将 curr 推进至交换后靠后的节点 first，作为下一对节点的前驱
            curr = first;
        }

        // 返回交换完成后的新链表头节点
        return dummy.next;
    }
}`,
  },

  '19': {
    intuition:
      '删除单链表的倒数第 n 个节点时，常规两次遍历法需先统计总长度 L 再定位第 L - n 个节点作为前驱。为实现一趟扫描完成，采用固定间距双指针结合虚拟头节点：令快指针 fast 先行 n 步与慢指针 slow 拉开间距 n，随后两者同步后移直至 fast 抵达最后一个节点，此时 slow 恰好停留在倒数第 n 个节点的直接前驱上，直接执行删除即可在 O(L) 时间与 O(1) 空间内求解。',
    steps: [
      '创建虚拟头节点 dummy = new ListNode(0, head)，初始化快慢指针 fast = dummy 与 slow = dummy，统一覆盖删除原头节点（n 等于链表长度）的情形。',
      '令 fast 先向前移动 n 步，建立 fast 与 slow 之间恒定为 n 的步距不变量。',
      '当 fast.next != null 时，同步令 fast = fast.next 与 slow = slow.next，维持间距 n 不变。',
      '循环终止时 fast 位于链表尾节点，slow 恰好位于倒数第 n 个节点的前驱位置；执行 slow.next = slow.next.next 完成删除。',
      '返回 dummy.next 作为最终链表头节点。',
    ],
    pitfalls: [
      '未使用虚拟头节点直接从 head 出发时，当 n 等于链表长度（需删除头节点）会出现前驱节点不存在的边界问题。',
      '需严格对齐“先行步数”与“循环终止条件”的配对关系：若 fast 先走 n 步则循环条件为 fast.next != null；若先走 n + 1 步则循环条件为 fast != null，二者混用会导致删错相邻节点。',
      '单节点链表且 n == 1 时，fast 先行 1 步即停在尾节点，while 循环不执行，slow 停在 dummy 并正确将 dummy.next 置为 null。',
    ],
    javaCode: `class Solution {
    public ListNode removeNthFromEnd(ListNode head, int n) {
        // 引入虚拟头节点，统一处理删除原链表头节点（n == 链表长度）的情况
        ListNode dummy = new ListNode(0, head);
        // 快指针与慢指针均从虚拟头节点出发
        ListNode fast = dummy;
        ListNode slow = dummy;

        // 快指针先行 n 步，使 fast 与 slow 之间保持固定间距 n
        for (int i = 0; i < n; i++) {
            fast = fast.next;
        }

        // 双指针同步推进，直至 fast 到达链表最后一个节点
        while (fast.next != null) {
            fast = fast.next;
            slow = slow.next;
        }

        // 此时 slow 恰好指向倒数第 n 个节点的前驱，直接跳过目标节点完成删除
        slow.next = slow.next.next;
        // 返回虚拟头节点的后继，避免原头节点被删后返回无效节点
        return dummy.next;
    }
}`,
  },
}
